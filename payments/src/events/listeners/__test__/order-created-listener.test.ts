import { expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { OrderStatus, type OrderCreatedEvent } from "@jarbotickets/common";
import { OrderCreatedListener } from "../order-created-listener.js";
import { Order } from "../../../models/order.js";

function message() {
  const ack = jest.fn();
  return { ack, msg: { ack } as unknown as JsMsg };
}

function data(id: string): OrderCreatedEvent["data"] {
  return {
    id,
    version: 0,
    status: OrderStatus.Created,
    userId: new mongoose.Types.ObjectId().toHexString(),
    expiresAt: new Date().toISOString(),
    ticket: {
      id: new mongoose.Types.ObjectId().toHexString(),
      price: 20,
    },
  };
}

it("saves a replica of the order", async () => {
  const listener = new OrderCreatedListener({} as NatsConnection);
  const event = data(new mongoose.Types.ObjectId().toHexString());
  const { ack, msg } = message();

  await listener.onMessage(event, msg);

  const order = await Order.findById(event.id);
  expect(order).toBeDefined();
  expect(order!.price).toEqual(20);
  expect(order!.userId).toEqual(event.userId);
  expect(ack).toHaveBeenCalled();
});

it("acks a redelivery when the order already exists", async () => {
  const listener = new OrderCreatedListener({} as NatsConnection);
  const event = data(new mongoose.Types.ObjectId().toHexString());
  await Order.build({
    id: event.id,
    version: event.version,
    userId: event.userId,
    price: event.ticket.price,
    status: OrderStatus.Created,
  }).save();
  const { ack, msg } = message();

  await listener.onMessage(event, msg);

  expect(ack).toHaveBeenCalled();
  expect(await Order.countDocuments({ _id: event.id })).toEqual(1);
});

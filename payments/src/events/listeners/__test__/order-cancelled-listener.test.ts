import { expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { OrderStatus } from "@jarbotickets/common";
import { OrderCancelledListener } from "../order-cancelled-listener.js";
import { Order } from "../../../models/order.js";

it("marks the order as cancelled", async () => {
  const listener = new OrderCancelledListener({} as NatsConnection);
  const order = await Order.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    version: 0,
    userId: new mongoose.Types.ObjectId().toHexString(),
    price: 20,
    status: OrderStatus.Created,
  }).save();
  const ack = jest.fn();

  await listener.onMessage(
    { id: order.id, version: 1, ticket: { id: new mongoose.Types.ObjectId().toHexString() } },
    { ack } as unknown as JsMsg,
  );

  const updated = await Order.findById(order.id);
  expect(updated!.status).toEqual(OrderStatus.Cancelled);
  expect(updated!.version).toEqual(1);
  expect(ack).toHaveBeenCalled();
});

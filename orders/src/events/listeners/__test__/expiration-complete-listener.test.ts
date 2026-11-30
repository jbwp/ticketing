import { expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { OrderStatus } from "@jarbotickets/common";
import { ExpirationCompleteListener } from "../expiration-complete-listener.js";
import { Order } from "../../../models/order.js";
import { Ticket } from "../../../models/ticket.js";
import { mockCancelPublish } from "../../../test/setup-mocks.js";

function message() {
  const ack = jest.fn();
  return { ack, msg: { ack } as unknown as JsMsg };
}

async function saveOrder() {
  const ticket = Ticket.build({
    title: "concert",
    price: 20,
    version: 0,
  });
  await ticket.save();
  const order = Order.build({
    userId: new mongoose.Types.ObjectId().toHexString(),
    status: OrderStatus.Created,
    expiresAt: new Date(),
    ticket,
  });
  await order.save();
  return order;
}

it("cancels the order and publishes order cancelled", async () => {
  const listener = new ExpirationCompleteListener({} as NatsConnection);
  const order = await saveOrder();
  const { ack, msg } = message();

  await listener.onMessage({ orderId: order.id }, msg);

  const updated = await Order.findById(order.id);
  expect(updated!.status).toEqual(OrderStatus.Cancelled);
  expect(mockCancelPublish).toHaveBeenCalledWith({
    id: order.id,
    version: updated!.version,
    ticket: { id: order.ticket.id },
  });
  expect(ack).toHaveBeenCalled();
});

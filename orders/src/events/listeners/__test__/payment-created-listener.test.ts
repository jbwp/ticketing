import { expect, it, jest } from "@jest/globals";
import mongoose from "mongoose";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { OrderStatus } from "@jarbotickets/common";
import { PaymentCreatedListener } from "../payment-created-listener.js";
import { Order } from "../../../models/order.js";
import { Ticket } from "../../../models/ticket.js";

it("marks the order as completed", async () => {
  const listener = new PaymentCreatedListener({} as NatsConnection);
  const ticket = Ticket.build({ title: "concert", price: 20, version: 0 });
  await ticket.save();
  const order = Order.build({
    userId: new mongoose.Types.ObjectId().toHexString(),
    status: OrderStatus.Created,
    expiresAt: new Date(),
    ticket,
  });
  await order.save();
  const ack = jest.fn();

  await listener.onMessage(
    {
      id: new mongoose.Types.ObjectId().toHexString(),
      orderId: order.id,
      stripeId: "stripe_charge",
    },
    { ack } as unknown as JsMsg,
  );

  const updated = await Order.findById(order.id);
  expect(updated!.status).toEqual(OrderStatus.Completed);
  expect(ack).toHaveBeenCalled();
});

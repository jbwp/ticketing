import { Listener, OrderCancelledEvent, OrderStatus, Subjects } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { Order } from "../../models/order.js";

export class OrderCancelledListener extends Listener<OrderCancelledEvent> {
  readonly subject = Subjects.OrderCancelled;
  readonly durableName = "payments-order-cancelled" as const;
  readonly stream = "ORDERS" as const;

  async onMessage(data: OrderCancelledEvent["data"], msg: JsMsg): Promise<void> {
    const order = await Order.findByEvent(data);
    if (!order) {
      throw new Error("Order not found");
    }
    order.set({ status: OrderStatus.Cancelled, version: data.version });
    await order.save();
    msg.ack();
  }
}

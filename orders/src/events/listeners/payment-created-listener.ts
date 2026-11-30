import { Listener, OrderStatus, PaymentCreatedEvent, Subjects } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { Order } from "../../models/order.js";

export class PaymentCreatedListener extends Listener<PaymentCreatedEvent> {
  readonly subject = Subjects.PaymentCreated;
  readonly durableName = "orders-payment-created" as const;
  readonly stream = "PAYMENTS" as const;

  async onMessage(data: PaymentCreatedEvent["data"], msg: JsMsg): Promise<void> {
    const order = await Order.findById(data.orderId);
    if (!order) {
      throw new Error("Order not found");
    }
    order.set({ status: OrderStatus.Completed });
    await order.save();
    msg.ack();
  }
}

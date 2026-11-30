import { ExpirationCompleteEvent, Listener, OrderStatus, Subjects } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { Order } from "../../models/order.js";
import { OrderCancelledPublisher } from "../publishers/order-cancelled-publisher.js";

export class ExpirationCompleteListener extends Listener<ExpirationCompleteEvent> {
  readonly subject = Subjects.ExpirationComplete;
  readonly durableName = "orders-expiration-complete" as const;
  readonly stream = "EXPIRATION" as const;

  async onMessage(data: ExpirationCompleteEvent["data"], msg: JsMsg): Promise<void> {
    const order = await Order.findById(data.orderId).populate("ticket");
    if (!order) {
      throw new Error("Order not found");
    }
    if (order.status === OrderStatus.Completed) {
      msg.ack();
      return;
    }

    if (order.status === OrderStatus.Cancelled) {
      msg.ack();
      return;
    }

    if (order.status !== OrderStatus.Created) {
      msg.ack();
      return;
    }

    order.status = OrderStatus.Cancelled;
    await order.save();
    await new OrderCancelledPublisher(this.client).publish({
      id: order.id,
      version: order.version,
      ticket: {
        id: order.ticket.id,
      },
    });
    msg.ack();
  }
}

import { Listener, OrderCreatedEvent, OrderStatus, Subjects } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { Order } from "../../models/order.js";

export class OrderCreatedListener extends Listener<OrderCreatedEvent> {
  readonly subject = Subjects.OrderCreated;
  readonly durableName = "payments-order-created" as const;
  readonly stream = "ORDERS" as const;

  async onMessage(data: OrderCreatedEvent["data"], msg: JsMsg): Promise<void> {
    const existing = await Order.findById(data.id);
    if (existing) {
      msg.ack();
      return;
    }

    const order = Order.build({
      id: data.id,
      version: data.version,
      userId: data.userId,
      price: data.ticket.price,
      status: data.status as OrderStatus,
    });
    try {
      await order.save();
    } catch (err) {
      const code = typeof err === "object" && err !== null && "code" in err ? err.code : undefined;
      if (code !== 11000) {
        throw err;
      }
    }
    msg.ack();
  }
}

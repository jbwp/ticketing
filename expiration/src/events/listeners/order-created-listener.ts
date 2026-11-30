import { Listener, OrderCreatedEvent, Subjects } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { expirationQueue } from "../../queues/expiration-queue.js";

export function expirationDelay(expiresAt: string): number {
  const override = process.env.EXPIRATION_WINDOW_SECONDS;
  if (override !== undefined && override !== "") {
    const seconds = Number(override);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return seconds * 1000;
    }
  }
  return Math.max(new Date(expiresAt).getTime() - Date.now(), 0);
}

export class OrderCreatedListener extends Listener<OrderCreatedEvent> {
  readonly subject = Subjects.OrderCreated;
  readonly durableName = "expiration-order-created" as const;
  readonly stream = "ORDERS" as const;

  async onMessage(data: OrderCreatedEvent["data"], msg: JsMsg): Promise<void> {
    try {
      await expirationQueue.add(
        { orderId: data.id },
        { delay: expirationDelay(data.expiresAt), jobId: data.id },
        // { delay: 10000, jobId: data.id },
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (!message.toLowerCase().includes("already exists")) {
        throw err;
      }
    }
    msg.ack();
  }
}

import { Listener, Subjects, TicketCreatedEvent } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { Ticket } from "../../models/ticket.js";

export class TicketCreatedListener extends Listener<TicketCreatedEvent> {
  readonly subject = Subjects.TicketCreated;
  readonly durableName = "orders-ticket-created" as const;
  readonly stream = "TICKETS" as const;

  async onMessage(data: TicketCreatedEvent["data"], msg: JsMsg): Promise<void> {
    const existing = await Ticket.findById(data.id);
    if (existing) {
      msg.ack();
      return;
    }

    const ticket = Ticket.build({
      id: data.id,
      title: data.title,
      price: data.price,
      version: 0,
    });
    try {
      await ticket.save();
    } catch (err) {
      const code = typeof err === "object" && err !== null && "code" in err ? err.code : undefined;
      if (code !== 11000) {
        throw err;
      }
    }
    msg.ack();
  }
}

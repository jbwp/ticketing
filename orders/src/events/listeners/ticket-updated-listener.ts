import { Listener, Subjects, TicketUpdatedEvent } from "@jarbotickets/common";
import type { JsMsg } from "@nats-io/jetstream";
import { Ticket } from "../../models/ticket.js";

export class TicketUpdatedListener extends Listener<TicketUpdatedEvent> {
  readonly subject = Subjects.TicketUpdated;
  readonly durableName = "orders-ticket-updated" as const;
  readonly stream = "TICKETS" as const;

  async onMessage(data: TicketUpdatedEvent["data"], msg: JsMsg): Promise<void> {
    const ticket = await Ticket.findByEvent(data);
    if (!ticket) {
      throw new Error("Ticket not found");
    }
    ticket.set({ title: data.title, price: data.price, version: data.version });
    await ticket.save();
    msg.ack();
  }
}

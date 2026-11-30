import { jetstream } from "@nats-io/jetstream";
import { Subjects } from "@jarbotickets/common";
import { Ticket, type TicketDoc } from "../../models/ticket.js";
import { natsWrapper } from "../../nats-wrapper.js";

export async function publishTicketCreated(ticket: TicketDoc): Promise<void> {
  const js = jetstream(natsWrapper.client);
  const pa = await js.publish(
    Subjects.TicketCreated,
    JSON.stringify({
      id: ticket.id,
      title: ticket.title,
      price: ticket.price,
      userId: ticket.userId,
    }),
    { msgID: ticket.id },
  );
  console.log(
    `Published event to ${Subjects.TicketCreated} at ${pa.stream}, sequence ${pa.seq}, duplicate ${pa.duplicate}`,
  );
}

export async function publishPendingTickets(): Promise<void> {
  const pending = await Ticket.find({ published: false });
  for (const ticket of pending) {
    await publishTicketCreated(ticket);
    ticket.set({ published: true });
    await ticket.save();
  }
}

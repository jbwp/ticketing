import { Publisher, Subjects, type TicketCreatedEvent } from "@jarbotickets/common";

export class TicketCreatedPublisher extends Publisher<TicketCreatedEvent> {
  readonly subject = Subjects.TicketCreated as typeof Subjects.TicketCreated & string;
}

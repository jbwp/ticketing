import { Publisher, Subjects, type TicketUpdatedEvent } from "@jarbotickets/common";

export class TicketUpdatedPublisher extends Publisher<TicketUpdatedEvent> {
  readonly subject = Subjects.TicketUpdated as typeof Subjects.TicketUpdated & string;
}
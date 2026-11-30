import { Publisher } from "./base-publisher.js";
import type { TicketUpdatedEvent } from "./ticket-updated-event.js";
import { Subjects } from "./subjects.js";

export class TicketUpdatedPublisher extends Publisher<TicketUpdatedEvent> {
  readonly subject = Subjects.TicketUpdated as typeof Subjects.TicketUpdated & string;
}

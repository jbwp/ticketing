import type { JsMsg } from "@nats-io/jetstream";
import { Listener } from "./base-listener.js";
import { Subjects } from "./subjects.js";
import type { TicketUpdatedEvent } from "./ticket-updated-event.js";

export class TicketUpdatedListener extends Listener<TicketUpdatedEvent> {
  readonly subject = Subjects.TicketUpdated;
  readonly stream = "TICKETS";
  readonly durableName = "ticket-consumer-2";

  onMessage(data: TicketUpdatedEvent["data"], msg: JsMsg): void {
    console.log(
      `ticket updated: ${data.title}, price ${data.price}, user ${data.userId}, version ${data.version}, sequence ${msg.seq}`,
    );
    msg.ack();
  }
}

import type { JsMsg } from "@nats-io/jetstream";
import { Listener } from "./base-listener.js";
import { Subjects } from "./subjects.js";
import type { TicketCreatedEvent } from "./ticket-created-event.js";



export class TicketCreatedListener extends Listener<TicketCreatedEvent> {
  readonly subject = Subjects.TicketCreated;
  readonly stream = "TICKETS";
  readonly durableName = "ticket-consumer" as const;
  

  onMessage(data: TicketCreatedEvent["data"], msg: JsMsg): void {
    console.log(
      `ticket created: ${data.title}, price ${data.price}, user ${data.userId}, sequence ${msg.seq}`,
    );
    msg.ack();
  }
}

import { connect, type NatsConnection } from "@nats-io/transport-node";
import {
  DeliverPolicy,
  jetstream,
  type Consumer,
  type ConsumerMessages,
  type JetStreamClient,
  type JsMsg,
} from "@nats-io/jetstream";
import { closeOnSignal } from "./close-on-signal.js";

const nc: NatsConnection = await connect({ servers: "nats://127.0.0.1:4222",name: "listen-3" });
closeOnSignal(nc);
const js: JetStreamClient = jetstream(nc);
const c: Consumer = await js.consumers.get("TICKETS", {deliver_policy: DeliverPolicy.All}); //tworzy konsumenta uporządkowanego, a biblioteka zakłada mu ack_policy: none.

console.log("Listening on ticket.created-3");
const messages: ConsumerMessages = await c.consume();
for await (const m of messages) {
  logPublished(m);
}

function logPublished(m: JsMsg): void {
  console.log(
    `Published ${m.subject} on ${m.info.stream}, sequence ${m.info.streamSequence}: ${m.string()}, data: ${m.data.toString()}`,
  );
  // m.ack(); //można pominąć
}
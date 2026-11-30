import { connect, type NatsConnection } from "@nats-io/transport-node";
import {
  AckPolicy,
  DeliverPolicy,
  JetStreamApiError,
  RetentionPolicy,
  jetstream,
  jetstreamManager,
  type Consumer,
  type ConsumerMessages,
  type JetStreamClient,
  type JsMsg,
} from "@nats-io/jetstream";
import { closeOnSignal } from "./close-on-signal.js";

const nc: NatsConnection = await connect({ servers: "nats://127.0.0.1:4222",name: "listen-4" });
closeOnSignal(nc);
const js: JetStreamClient = jetstream(nc);
const jsm = await jetstreamManager(nc);
const stream = await jsm.streams.info("TICKETS");
stream.config.retention = RetentionPolicy.Limits;
// Limits: wiadomość zostaje do limitu wieku, liczby albo rozmiaru; ack() jej nie kasuje, domyślna.
// Interest: znika, gdy wszyscy obecni konsumenci ją potwierdzą.
// Workqueue: znika po pierwszym ack(); drugi konsument jej nie dostanie.
console.log(`Stream ${stream.config.name} config: ${JSON.stringify(stream.config)}`);
const updated = await jsm.streams.update("TICKETS", stream.config);
console.log(`Stream ${updated.config.name} retention: ${updated.config.retention}`);
try {
  const c = await jsm.consumers.add("TICKETS", {
    durable_name: "ticket-consumer-4",
    ack_policy: AckPolicy.Explicit,
    deliver_policy: DeliverPolicy.All,
  });
  console.log(`Created durable consumer: ${c.config.name}`);
} catch (err) {
  const alreadyExists = err instanceof JetStreamApiError && err.code === 10058;
  if (!alreadyExists) {
    throw err;
  }
}
const c: Consumer = await js.consumers.get("TICKETS", "ticket-consumer-4");
const info = await c.info();
console.log(`Listening on ${info.name}`);

const messages: ConsumerMessages = await c.consume();
for await (const m of messages) {
  logPublished(m);
}

function logPublished(m: JsMsg): void {
  console.log(
    `Published ${m.subject} on ${m.info.stream}, sequence ${m.info.streamSequence}: ${m.string()}, data: ${m.data.toString()}`,
  );
  m.ack(); //można pominąć
}
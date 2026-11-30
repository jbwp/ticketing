import { connect } from "@nats-io/transport-node";
import { jetstreamManager } from "@nats-io/jetstream";
import { AckPolicy, DeliverPolicy } from "@nats-io/jetstream";
import { closeOnSignal } from "./close-on-signal.js";
import { Subjects } from "@jarbotickets/common";

const nc = await connect({ servers: "nats://127.0.0.1:4222" });
closeOnSignal(nc);
const jsm = await jetstreamManager(nc);
const info = await jsm.consumers.add("TICKETS", {
  durable_name: "ticket-consumer",
  filter_subject: Subjects.TicketCreated,
  ack_policy: AckPolicy.Explicit,
  deliver_policy: DeliverPolicy.All,
});
console.log(`Created durable consumer: ${info.config.name}`);

await nc.close(); 
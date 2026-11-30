import { connect } from "@nats-io/transport-node";
import { jetstream } from "@nats-io/jetstream";
import { closeOnSignal } from "./close-on-signal.js";

const nc = await connect({ servers: "nats://127.0.0.1:4222" });
closeOnSignal(nc);
const js = jetstream(nc);

const c = await js.consumers.get("TICKETS", "ticket-consumer");
const info = await c.info();
const n = info.num_pending;
if (n === 0) {
  console.log("nothing to read");
} else {
  const msgs = await c.fetch({ max_messages: n });
  for await (const msg of msgs) {
    console.log(`Received message: ${msg.string()}`);
    msg.ack();
  }
}

await nc.close(); 
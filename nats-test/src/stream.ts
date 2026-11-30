import { connect } from "@nats-io/transport-node";
import { jetstreamManager } from "@nats-io/jetstream";
import { closeOnSignal } from "./close-on-signal.js";

const nc = await connect({ servers: "nats://127.0.0.1:4222" });
closeOnSignal(nc);

const jsm = await jetstreamManager(nc);
const info = await jsm.streams.add({
  name: "TICKETS",
  subjects: ["ticket.>"],
});
console.log(`Created stream: ${info.config.name}`);

await nc.close();
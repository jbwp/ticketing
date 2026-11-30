import { connect } from "@nats-io/transport-node";
import { closeOnSignal } from "./close-on-signal.js";
import { TicketCreatedListener } from "./events/ticket-created-listener.js";
import { TicketUpdatedListener } from "./events/ticket-updated-listener.js";

const nc = await connect({
  servers: "nats://127.0.0.1:4222",
  name: "listeners",
});
console.log(`Connected to ${nc.getServer()}`);
closeOnSignal(nc);


const created = new TicketCreatedListener(nc);
const updated = new TicketUpdatedListener(nc);

await Promise.all([created.listen(), updated.listen()]);
await nc.close();
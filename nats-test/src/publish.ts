import { randomUUID } from "node:crypto";
import { connect } from "@nats-io/transport-node";
import { jetstream } from "@nats-io/jetstream";
import { closeOnSignal } from "./close-on-signal.js";
import { Subjects } from "./events/subjects.js";

const nc = await connect({ servers: "nats://127.0.0.1:4222" });
closeOnSignal(nc);
console.log(`Connected to ${nc.getServer()}`);
const js = jetstream(nc);

const data ={
  title: "concert",
  price: 20,
  userId: "123",
};

const subject = Subjects.TicketCreated;
const dataString = JSON.stringify(data);
const pa = await js.publish(subject, dataString, {
  msgID: `${subject}-${randomUUID()}`,
});
console.log(`Published message to ${subject} at ${pa.stream}, sequence ${pa.seq}, duplicate ${pa.duplicate}`);

await nc.close();
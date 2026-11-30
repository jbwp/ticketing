import { connect } from "@nats-io/transport-node";
import { closeOnSignal } from "./close-on-signal.js";
import { TicketCreatedPublisher } from "./events/ticket-created-publisher.js";
import { TicketUpdatedPublisher } from "./events/ticket-updated-publisher.js";

const nc = await connect({
  servers: "nats://127.0.0.1:4222",
  name: "publisher",
});
console.log(`Connected to ${nc.getServer()}`);
closeOnSignal(nc);

const publisher = new TicketCreatedPublisher(nc);
try { 
await publisher.publish({
    title: "concert",
    price: 20,
    userId: "123",
  });
  console.log("Created message published");
} catch (error) {
  console.error(error);
}

const updated =  new TicketUpdatedPublisher(nc);
try { 
  await updated.publish({
    title: "concert updated",
    price: 30,
    userId: "123",
    version: 1,
  });
  console.log("Updated message published");
} catch (error) {
  console.error(error);
}


await nc.close();
import app from "./app.js";
import { connectToMongo } from "./mongo-client.js";
import { connectNats } from "./nats-wrapper.js";
import { publishPendingTickets } from "./events/publishers/publish-ticket-created.js";
import { OrderCancelledListener } from "./events/listeners/order-cancelled-listener.js";
import { OrderCreatedListener } from "./events/listeners/order-created-listener.js";

try {
  await connectToMongo();
  const nc = await connectNats();
  new OrderCreatedListener(nc).listen();
  new OrderCancelledListener(nc).listen();
  await publishPendingTickets();
  app.listen(3000, () => {
    console.log("Listening on port 3000!!");
  });
} catch (err) {
  console.error(err);
  process.exit(1);
}

import app from "./app.js";
import { connectToMongo } from "./mongo-client.js";
import { connectNats } from "./nats-wrapper.js";
import { ExpirationCompleteListener } from "./events/listeners/expiration-complete-listener.js";
import { PaymentCreatedListener } from "./events/listeners/payment-created-listener.js";
import { TicketCreatedListener } from "./events/listeners/ticket-created-listener.js";
import { TicketUpdatedListener } from "./events/listeners/ticket-updated-listener.js";


try {
  await connectToMongo();
  const nc = await connectNats();
  new TicketCreatedListener(nc).listen();
  new TicketUpdatedListener(nc).listen();
  new ExpirationCompleteListener(nc).listen();
  new PaymentCreatedListener(nc).listen();

  app.listen(3000, () => {
    console.log("Starting ...???!!!");
    console.log("Listening on port 3000!!");
  });
} catch (err) {
  console.error(err);
  process.exit(1);
}

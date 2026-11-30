import { OrderCreatedListener } from "./events/listeners/order-created-listener.js";
import { connectNats } from "./nats-wrapper.js";

if (!process.env.REDIS_HOST) {
  throw new Error("REDIS_HOST must be defined");
}

try {
  const nc = await connectNats();
  new OrderCreatedListener(nc).listen();
} catch (err) {
  console.error(err);
  process.exit(1);
}

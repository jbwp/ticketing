import Queue from "bull";
import { ExpirationCompletePublisher } from "../events/publishers/expiration-complete-publisher.js";
import { natsWrapper } from "../nats-wrapper.js";

interface Payload {
  orderId: string;
}

if (!process.env.REDIS_HOST) {
  throw new Error("REDIS_HOST must be defined");
}

const expirationQueue = new Queue<Payload>("order:expiration", {
  redis: {
    host: process.env.REDIS_HOST,
  },
});

expirationQueue.process(async (job) => {
  console.log("Processing job ... in expiration queue");
  await new ExpirationCompletePublisher(natsWrapper.client).publish({
    orderId: job.data.orderId,
  });
});

export { expirationQueue };

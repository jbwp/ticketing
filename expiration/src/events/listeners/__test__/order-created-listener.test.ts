import { expect, it, jest } from "@jest/globals";
import type { JsMsg } from "@nats-io/jetstream";
import type { NatsConnection } from "@nats-io/transport-node";
import { OrderCreatedListener } from "../order-created-listener.js";

const mockQueueAdd = jest.fn(() => Promise.resolve());

jest.mock("../../../queues/expiration-queue.js", () => ({
  expirationQueue: {
    add: (...args: unknown[]) => mockQueueAdd(...args),
  },
}));

it("enqueues an expiration job with the delay from the environment", async () => {
  process.env.EXPIRATION_WINDOW_SECONDS = "5";
  const listener = new OrderCreatedListener({} as NatsConnection);
  const ack = jest.fn();
  const msg = { ack } as unknown as JsMsg;
  const data = {
    id: "order-1",
    version: 0,
    status: "created",
    userId: "user",
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    ticket: { id: "ticket-1", price: 10 },
  };

  await listener.onMessage(data, msg);

  expect(mockQueueAdd).toHaveBeenCalledWith(
    { orderId: data.id },
    { delay: 5000, jobId: data.id },
  );
  expect(ack).toHaveBeenCalled();
  delete process.env.EXPIRATION_WINDOW_SECONDS;
});

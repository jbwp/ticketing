import { jest } from "@jest/globals";

export const mockPublish = jest.fn((_data: unknown) => Promise.resolve());
export const mockCancelPublish = jest.fn((_data: unknown) => Promise.resolve());

jest.mock("../nats-wrapper.js", () => ({
  natsWrapper: { client: {} },
}));

jest.mock("../events/publishers/order-created-publisher.js", () => ({
  OrderCreatedPublisher: class {
    publish(data: unknown) {
      return mockPublish(data);
    }
  },
}));

jest.mock("../events/publishers/order-cancelled-publisher.js", () => ({
  OrderCancelledPublisher: class {
    publish(data: unknown) {
      return mockCancelPublish(data);
    }
  },
}));

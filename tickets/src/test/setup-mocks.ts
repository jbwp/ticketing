import { jest } from "@jest/globals";

export const mockPublishTicketCreated = jest.fn((_ticket: unknown) => Promise.resolve());
export const mockPublishTicketUpdated = jest.fn((_data: unknown) => Promise.resolve());

jest.mock("../nats-wrapper.js", () => ({
  natsWrapper: { client: {} },
}));

jest.mock("../events/publishers/publish-ticket-created.js", () => ({
  publishTicketCreated(ticket: unknown) {
    return mockPublishTicketCreated(ticket);
  },
}));

jest.mock("../events/publishers/ticket-updated-publisher.js", () => ({
  TicketUpdatedPublisher: class {
    publish(data: unknown) {
      return mockPublishTicketUpdated(data);
    }
  },
}));

jest.mock("../events/publishers/ticket-created-publisher.js", () => ({
  TicketCreatedPublisher: class {
    publish(data: unknown) {
      return mockPublishTicketCreated(data);
    }
  },
}));

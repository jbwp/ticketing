import { jest } from "@jest/globals";

export const mockPaymentPublish = jest.fn((_data: unknown) => Promise.resolve());

export const mockChargeCreate = jest.fn((_data: unknown) =>
  Promise.resolve({ id: "stripe_charge", status: "succeeded" }),
);

jest.mock("../nats-wrapper.js", () => ({
  natsWrapper: { client: {} },
}));

// jest.mock("../stripe.js", () => ({
//   stripe: {
//     paymentIntents: {
//       create: (data: unknown) => mockChargeCreate(data),
//     },
//   },
// }));

jest.mock("../events/publishers/payment-created-publisher.js", () => ({
  PaymentCreatedPublisher: class {
    publish(data: unknown) {
      return mockPaymentPublish(data);
    }
  },
}));

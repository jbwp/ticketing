import { connect } from "@nats-io/transport-node";
import { AckPolicy, DeliverPolicy, jetstreamManager } from "@nats-io/jetstream";

const ticketsStreamName = "TICKETS" as const;
const ticketsSubjects = ["ticket.>"];
const ordersTicketCreatedConsumer = "orders-ticket-created" as const;
const ordersTicketUpdatedConsumer = "orders-ticket-updated" as const;
const ordersStreamName = "ORDERS" as const ;
const ordersSubjects = ["order.>"];
const ticketsOrderCreatedConsumer = "tickets-order-created" as const;
const ticketsOrderCancelledConsumer = "tickets-order-cancelled" as const;
const expirationOrderCreatedConsumer = "expiration-order-created" as const;
const expirationStreamName = "EXPIRATION" as const;
const expirationSubjects = ["expiration.>"];
const ordersExpirationCompleteConsumer = "orders-expiration-complete" as const;
const paymentsOrderCreatedConsumer = "payments-order-created" as const;
const paymentsOrderCancelledConsumer = "payments-order-cancelled" as const;
const paymentsStreamName = "PAYMENTS" as const;
const paymentsSubjects = ["payment.>"];
const ordersPaymentCreatedConsumer = "orders-payment-created" as const;
const natsUrl = process.env.NATS_URL ?? "nats://nats-srv:4222";

function isMissing(err: unknown, errorName: string, apiCode: number): boolean {
  if (!(err instanceof Error)) {
    return false;
  }
  if (err.name === errorName) {
    return true;
  }
  const code = "code" in err ? (err as { code: unknown }).code : undefined;
  return code === apiCode || code === 404;
}

const nc = await connect({ servers: natsUrl, name: "nats-stream-setup" });

try {
  const jsm = await jetstreamManager(nc);
  try {
    const existing = await jsm.streams.info(ticketsStreamName);
    console.log(`Stream ${existing.config.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "StreamNotFoundError", 10059)) {
      throw err;
    }
    const info = await jsm.streams.add({ name: ticketsStreamName, subjects: ticketsSubjects });
    console.log(`Created stream ${info.config.name} for ${info.config.subjects?.join(", ")}`);
  }

  try {
    const existing = await jsm.consumers.info(ticketsStreamName, ordersTicketCreatedConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(ticketsStreamName, {
      durable_name: ordersTicketCreatedConsumer,
      filter_subject: "ticket.created",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${ticketsStreamName} for ticket.created`);
  }

  try {
    const existing = await jsm.consumers.info(ticketsStreamName, ordersTicketUpdatedConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(ticketsStreamName, {
      durable_name: ordersTicketUpdatedConsumer,
      filter_subject: "ticket.updated",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${ticketsStreamName} for ticket.updated`);
  }

  try {
    const existing = await jsm.streams.info(ordersStreamName);
    console.log(`Stream ${existing.config.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "StreamNotFoundError", 10059)) {
      throw err;
    }
    const info = await jsm.streams.add({ name: ordersStreamName, subjects: ordersSubjects });
    console.log(`Created stream ${info.config.name} for ${info.config.subjects?.join(", ")}`);
  }

  try {
    const existing = await jsm.consumers.info(ordersStreamName, ticketsOrderCreatedConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(ordersStreamName, {
      durable_name: ticketsOrderCreatedConsumer,
      filter_subject: "order.created",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${ordersStreamName}`);
  }

  try {
    const existing = await jsm.consumers.info(ordersStreamName, ticketsOrderCancelledConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(ordersStreamName, {
      durable_name: ticketsOrderCancelledConsumer,
      filter_subject: "order.cancelled",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${ordersStreamName}`);
  }

  try {
    const existing = await jsm.consumers.info(ordersStreamName, expirationOrderCreatedConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(ordersStreamName, {
      durable_name: expirationOrderCreatedConsumer,
      filter_subject: "order.created",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${ordersStreamName}`);
  }

  try {
    const existing = await jsm.streams.info(expirationStreamName);
    console.log(`Stream ${existing.config.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "StreamNotFoundError", 10059)) {
      throw err;
    }
    const info = await jsm.streams.add({ name: expirationStreamName, subjects: expirationSubjects });
    console.log(`Created stream ${info.config.name} for ${info.config.subjects?.join(", ")}`);
  }

  try {
    const existing = await jsm.consumers.info(expirationStreamName, ordersExpirationCompleteConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(expirationStreamName, {
      durable_name: ordersExpirationCompleteConsumer,
      filter_subject: "expiration.complete",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${expirationStreamName}`);
  }

  try {
    const existing = await jsm.consumers.info(ordersStreamName, paymentsOrderCreatedConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(ordersStreamName, {
      durable_name: paymentsOrderCreatedConsumer,
      filter_subject: "order.created",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${ordersStreamName}`);
  }

  try {
    const existing = await jsm.consumers.info(ordersStreamName, paymentsOrderCancelledConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(ordersStreamName, {
      durable_name: paymentsOrderCancelledConsumer,
      filter_subject: "order.cancelled",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${ordersStreamName}`);
  }

  try {
    const existing = await jsm.streams.info(paymentsStreamName);
    console.log(`Stream ${existing.config.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "StreamNotFoundError", 10059)) {
      throw err;
    }
    const info = await jsm.streams.add({ name: paymentsStreamName, subjects: paymentsSubjects });
    console.log(`Created stream ${info.config.name} for ${info.config.subjects?.join(", ")}`);
  }

  try {
    const existing = await jsm.consumers.info(paymentsStreamName, ordersPaymentCreatedConsumer);
    console.log(`Consumer ${existing.name} already exists`);
  } catch (err) {
    if (!isMissing(err, "ConsumerNotFoundError", 10014)) {
      throw err;
    }
    const info = await jsm.consumers.add(paymentsStreamName, {
      durable_name: ordersPaymentCreatedConsumer,
      filter_subject: "payment.created",
      ack_policy: AckPolicy.Explicit,
      deliver_policy: DeliverPolicy.All,
    });
    console.log(`Created consumer ${info.name} on ${paymentsStreamName}`);
  }
} finally {
  await nc.close();
}

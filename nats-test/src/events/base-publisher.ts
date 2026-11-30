import type { NatsConnection } from "@nats-io/transport-node";
import { jetstream } from "@nats-io/jetstream";
import type { Event } from "./base-listener.js";

export abstract class Publisher<T extends Event> {
  abstract subject: T["subject"];
  protected client: NatsConnection;

  constructor(client: NatsConnection) {
    this.client = client;
  }

  async publish(data: T["data"]): Promise<void> {
    const js = jetstream(this.client);
    const pa = await js.publish(this.subject, JSON.stringify(data));
    console.log(`Published event to ${this.subject} at ${pa.stream}, sequence ${pa.seq}, duplicate ${pa.duplicate}`);
  }
}

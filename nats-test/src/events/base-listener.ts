import type { NatsConnection } from "@nats-io/transport-node";
import { jetstream, type JsMsg } from "@nats-io/jetstream";
import type { Subjects } from "./subjects.js";

export interface Event {
  subject: Subjects;
  data: unknown;
}

export abstract class Listener<T extends Event> {
  abstract subject: T["subject"];
  abstract durableName: string;
  abstract stream: string;
  abstract onMessage(data: T["data"], msg: JsMsg): void;
  protected client: NatsConnection;

  constructor(client: NatsConnection) {
    this.client = client;
  }

  async listen(): Promise<void> {
    const js = jetstream(this.client);
    const consumer = await js.consumers.get(this.stream, this.durableName);
    const messages = await consumer.consume();
    for await (const msg of messages) {
      console.log(`Message received: ${this.subject} / ${this.durableName}`);
      this.onMessage(this.parseMessage(msg), msg);
    }
  }

  parseMessage(msg: JsMsg): T["data"] {
    return JSON.parse(msg.string()) as T["data"];
  }
}

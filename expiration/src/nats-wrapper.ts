import { connect, type NatsConnection } from "@nats-io/transport-node";
import { closeOnSignal } from "./close-on-signal.js";

class NatsWrapper {
  private _client?: NatsConnection;

  get client(): NatsConnection {
    if (!this._client) {
      throw new Error("Cannot access NATS client before connecting");
    }
    return this._client;
  }

  async connect(natsUrl: string): Promise<NatsConnection> {
    this._client = await connect({
      servers: natsUrl,
      name: "expiration",
    });
    closeOnSignal(this._client);
    console.log(`Connected to NATS ${this._client.getServer()}`);
    return this._client;
  }
}

export const natsWrapper = new NatsWrapper();

export async function connectNats(): Promise<NatsConnection> {
  if (!process.env.NATS_URL) {
    throw new Error("NATS_URL must be defined");
  }
  return await natsWrapper.connect(process.env.NATS_URL);
}

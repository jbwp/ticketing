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
      name: "tickets",
    });
    closeOnSignal(this._client);
    console.log(`Connected to NATS ${this._client.getServer()}`);
    return this._client;
  }
} 

export const natsWrapper = new NatsWrapper();


export async function connectNats(): Promise<NatsConnection> {
  // const natsUrl = process.env.NATS_URL ?? "nats://nats-srv:4222";
  if (!process.env.NATS_URL) {
    throw new Error("NATS_URL must be defined");
  }
  return await natsWrapper.connect(process.env.NATS_URL);
}


// Poprzedni kod z nats-client.ts
// import { connect, type NatsConnection } from "@nats-io/transport-node";
// import { closeOnSignal } from "./close-on-signal.js";
//
// let client: NatsConnection | undefined;
//
// export async function connectNats(): Promise<NatsConnection> {
//   const nc = await connect({
//     servers: process.env.NATS_URL ?? "nats://nats-srv:4222",
//     name: "tickets",
//   });
//   client = nc;
//   closeOnSignal(nc);
//   console.log(`Connected to NATS ${nc.getServer()}`);
//   return nc;
// }
//
// export function natsClient(): NatsConnection {
//   if (!client) {
//     throw new Error("NATS client is not connected");
//   }
//   return client;
// }
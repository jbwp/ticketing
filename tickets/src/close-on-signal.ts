import type { NatsConnection } from "@nats-io/transport-node";

export function closeOnSignal(nc: NatsConnection): void {
  const stop = () => {
    void nc.close().finally(() => {
      console.log("Closing NATS connection");
      process.exit(0);
    });
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

import { Client } from "@colyseus/sdk";

const ENDPOINT =
  process.env.NEXT_PUBLIC_COLYSEUS_URL ??
  (typeof window !== "undefined"
    ? `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.hostname}:2567`
    : "ws://localhost:2567");

let client: InstanceType<typeof Client> | null = null;

export function getColyseusClient() {
  if (!client) {
    client = new Client(ENDPOINT);
  }
  return client;
}

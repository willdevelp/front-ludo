import { Client } from "@colyseus/sdk";

const ENDPOINT =
  process.env.NEXT_PUBLIC_COLYSEUS_URL

let client: InstanceType<typeof Client> | null = null;

export function getColyseusClient() {
  if (!client) {
    client = new Client(ENDPOINT);
  }
  return client;
}

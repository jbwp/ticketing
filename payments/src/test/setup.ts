import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

declare global {
  var signin: (id?: string) => Promise<string[] | undefined>;
}

function loadStripeSecret() {
  if (process.env.STRIPE_SECRET) {
    return;
  }
  const envPath = join(process.cwd(), ".env");
  if (!existsSync(envPath)) {
    throw new Error("Set STRIPE_SECRET or create payments/.env");
  }
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const separator = trimmed.indexOf("=");
    if (separator === -1) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (key === "STRIPE_SECRET") {
      process.env.STRIPE_SECRET = value;
    }
  }
  if (!process.env.STRIPE_SECRET) {
    throw new Error("STRIPE_SECRET is missing from payments/.env");
  }
}

loadStripeSecret();

let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.JWT_KEY = "asdf";

  mongo = await MongoMemoryServer.create();
  const mongoUri = mongo.getUri();
  process.env.MONGO_URI = mongoUri;

  await mongoose.connect(mongoUri, {
    runtimeAdapters: { os },
  } as mongoose.ConnectOptions);
}, 180_000);

beforeEach(async () => {
  jest.resetModules();
  const collections = await mongoose.connection.db?.collections();
  if (!collections) {
    return;
  }
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  if (mongo) {
    await mongo.stop();
  }
  await mongoose.connection.close();
}, 180_000);

global.signin = async (id?: string) => {
  const payload = {
    id: id ?? new mongoose.Types.ObjectId().toHexString(),
    email: "test@test.com",
  };
  const token = jwt.sign(payload, process.env.JWT_KEY!);
  const session = Buffer.from(JSON.stringify({ jwt: token })).toString("base64");
  return [`session=${session}`];
};

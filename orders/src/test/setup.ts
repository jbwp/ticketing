import os from "node:os";
import { afterAll, beforeAll, beforeEach } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

declare global {
  var signin: (id?: string) => Promise<string[] | undefined>;
} 
let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.JWT_KEY = "asdf";

  mongo = await MongoMemoryServer.create();
  const mongoUri = mongo.getUri();
  process.env.MONGO_URI = mongoUri;

  // Workaround for mongodb driver 7.6+ under Jest (missing client metadata "driver")
  await mongoose.connect(mongoUri, {
    runtimeAdapters: { os },
  } as mongoose.ConnectOptions);
}, 60_000);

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
}, 60_000);


global.signin = async (id?: string) => {
  // const email = "test@test.com";
  // const password = "password";
  // const response = await request(app)
  //   .post("/api/users/signup")
  //   .send({ email, password })
  //   .expect(201);
  // return response.get("Set-Cookie") ?? undefined;
  const payload = {
    id: id ?? new mongoose.Types.ObjectId().toHexString(),
    email: "test@test.com",
  };
  const token = jwt.sign(payload, process.env.JWT_KEY!);
  const session = Buffer.from(JSON.stringify({ jwt: token })).toString("base64");
  return [`session=${session}`];
};
import { createHmac } from "node:crypto";
import { spawnSync } from "node:child_process";

const baseUrl = process.env.BASE_URL ?? "http://ticketing.dev";
const count = 20;
const initialPrice = 100;
const updatedPrice = 300;
const titlePrefix = `price-check-${Date.now()}-`;

function command(args) {
  const result = spawnSync("kubectl", args, { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `kubectl ${args.join(" ")} failed`);
  }
  return result.stdout.trim();
}

function sessionCookie(user) {
  const secret = Buffer.from(
    command(["get", "secret", "jwt-secret", "-o", "jsonpath={.data.JWT_KEY}"]),
    "base64",
  );
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ id: user.id, email: user.email })).toString("base64url");
  const signature = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  const session = Buffer.from(JSON.stringify({ jwt: `${header}.${payload}.${signature}` })).toString("base64");
  return `session=${session}`;
}

async function request(path, { method, cookie, body }) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${method} ${path} -> ${response.status} ${text}`);
  }
  return { payload, cookie };
}

function readTickets(deployment, database) {
  const query = `JSON.stringify(db.tickets.find({ title: { $regex: "^${titlePrefix}" } }, { _id: 0, title: 1, price: 1, version: 1 }).toArray())`;
  const output = command([
    "exec",
    `deployment/${deployment}`,
    "--",
    "mongosh",
    database,
    "--quiet",
    "--eval",
    query,
  ]);
  const line = output.split(/\r?\n/).find((entry) => entry.startsWith("["));
  return line ? JSON.parse(line) : [];
}

function pricesLookRight(tickets) {
  return tickets.length === count && tickets.every((ticket) => ticket.price === updatedPrice);
}

async function waitForCopies() {
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    const tickets = readTickets("tickets-mongo-depl", "tickets");
    const orders = readTickets("orders-mongo-depl", "orders");
    if (pricesLookRight(tickets) && pricesLookRight(orders)) {
      return { tickets, orders };
    }
    console.log(`próba ${attempt}: tickets=${tickets.length}, orders=${orders.length}`);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return {
    tickets: readTickets("tickets-mongo-depl", "tickets"),
    orders: readTickets("orders-mongo-depl", "orders"),
  };
}

const email = `${titlePrefix}@test.com`;
const signup = await request("/api/users/signup", {
  method: "POST",
  body: { email, password: "password" },
});
const cookie = sessionCookie(signup.payload);

const created = [];
for (let index = 1; index <= count; index += 1) {
  const title = `${titlePrefix}${index}`;
  const { payload } = await request("/api/tickets", {
    method: "POST",
    cookie,
    body: { title, price: initialPrice },
  });
  created.push({ id: payload.id, title });
  console.log(`utworzono ${title} za ${initialPrice}`);
}

for (const ticket of created) {
  await request(`/api/tickets/${ticket.id}`, {
    method: "PUT",
    cookie,
    body: { title: ticket.title, price: updatedPrice },
  });
  console.log(`zmieniono ${ticket.title} na ${updatedPrice}`);
}

const { tickets, orders } = await waitForCopies();
console.log("tickets:", tickets);
console.log("orders:", orders);

if (!pricesLookRight(tickets) || !pricesLookRight(orders)) {
  throw new Error(`Oczekiwano ${count} biletów z ceną ${updatedPrice} w obu bazach`);
}

console.log(`Obie bazy mają ${count} biletów z ceną ${updatedPrice}`);

import { expect, it } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";
import { OrderStatus } from "@jarbotickets/common";
import app from "../../app.js";
import { Order } from "../../models/order.js";
import { Payment } from "../../models/payment.js";
import { stripe } from "../../stripe.js";
// import { mockChargeCreate, mockPaymentPublish } from "../../test/setup-mocks.js";

function buildOrder(userId: string, status = OrderStatus.Created) {
  return Order.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    version: 0,
    userId,
    price: 20,
    status,
  }).save();
}

it("returns 404 when the order does not exist", async () => {
  const cookie = await global.signin();
  const response = await request(app)
    .post("/api/payments")
    .set("Cookie", cookie!)
    .send({
      token: "tok_visa",
      orderId: new mongoose.Types.ObjectId().toHexString(),
    });
  expect(response.status).toEqual(404);
});

it("returns 401 when the order belongs to another user", async () => {
  const order = await buildOrder(new mongoose.Types.ObjectId().toHexString());
  const cookie = await global.signin();
  const response = await request(app)
    .post("/api/payments")
    .set("Cookie", cookie!)
    .send({ token: "tok_visa", orderId: order.id });
  expect(response.status).toEqual(401);
});

it("returns 400 when the order is cancelled", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const order = await buildOrder(userId, OrderStatus.Cancelled);
  const cookie = await global.signin(userId);
  const response = await request(app)
    .post("/api/payments")
    .set("Cookie", cookie!)
    .send({ token: "tok_visa", orderId: order.id });
  expect(response.status).toEqual(400);
});

// it("charges the card and publishes payment created", async () => {
//   const userId = new mongoose.Types.ObjectId().toHexString();
//   const order = await buildOrder(userId);
//   const cookie = await global.signin(userId);

//   const response = await request(app)
//     .post("/api/payments")
//     .set("Cookie", cookie!)
//     .send({ token: "pm_card_visa", orderId: order.id });

//   expect(response.status).toEqual(201);
//   expect(mockChargeCreate).toHaveBeenCalledWith({
//     amount: 20 * 100,
//     currency: "usd",
//     payment_method: "pm_card_visa",
//     confirm: true,
//     automatic_payment_methods: {
//       enabled: true,
//       allow_redirects: "never",
//     },
//   });

it("charges the card and publishes payment created", async () => {
  const userId = new mongoose.Types.ObjectId().toHexString();
  const price = Math.floor(Math.random() * 100000);
  const order = Order.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    version: 0,
    userId,
    price,
    status: OrderStatus.Created,
  });
  await order.save();

  const cookie = await global.signin(userId);

  const response = await request(app)
    .post("/api/payments")
    .set("Cookie", cookie!)
    .send({ token: "pm_card_visa", orderId: order.id });

  expect(response.status).toEqual(201);

  const paymentIntents = await stripe.paymentIntents.list({ limit: 50 });
  const paymentIntent = paymentIntents.data.find(
    (intent) => intent.amount === Math.round(price * 100),
  );

  expect(paymentIntent).toBeDefined();
  expect(paymentIntent!.currency).toEqual("usd");

  const payment = await Payment.findOne({
    orderId: order.id,
    stripeId: paymentIntent!.id,
  });
  expect(payment).not.toBeNull();

  // expect(mockChargeCreate).toHaveBeenCalledWith({
  //   amount: 20 * 100,
  //   currency: "usd",
  //   payment_method: "pm_card_visa",
  //   confirm: true,
  //   automatic_payment_methods: {
  //     enabled: true,
  //     allow_redirects: "never",
  //   },
  // });
  // expect(mockPaymentPublish).toHaveBeenCalledWith({
  //   id: payment!.id,
  //   orderId: order.id,
  //   stripeId: "stripe_charge",
  // });
}, 20_000);

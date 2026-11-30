import request from "supertest";
import app from "../../app.js";
import { expect, it } from "@jest/globals";




it("returns a 400 with an email that does not exist", async () => {
    await request(app)
    .post("/api/users/signin")
    .send({
      email: "test@test.com",
      password: "password",
    })
    .expect(400);
}); 

it("returns a 200 on successful signin", async () => {
  await request(app)
    .post("/api/users/signup")
    .send({
      email: "test@test.com",
      password: "password",
    })
    .expect(201);

  await request(app)
    .post("/api/users/signin")
    .send({
      email: "test@test.com",
      password: "password",
    })
    .expect(200);
}); 

it("returns a 400 with an invalid email", async () => {
  await request(app)
    .post("/api/users/signin")
    .send({
      email: "testtest.com",
      password: "password",
    })
    .expect(400);
}); 

it("returns a 400 with an invalid password", async () => {
  await request(app)
    .post("/api/users/signin")
    .send({
      email: "test@test.com",
      password: "p",
    })
    .expect(400);
}); 

it("returns a 400 with missing email and password", async () => {   
  await request(app)
    .post("/api/users/signin")
    .send({})
    .expect(400);
}); 

it("returns a 400 with an invalid email and password", async () => {
  await request(app)
    .post("/api/users/signin")
    .send({
      email: "testtest.com",    
      password: "p",
    })
    .expect(400);
}); 

it("responds with a cookie when given valid credentials", async () => {
  await request(app)
    .post("/api/users/signup")
    .send({
      email: "test@test.com",
      password: "password",
    })
    .expect(201);

  const response = await request(app)
    .post("/api/users/signin")
    .send({   
      email: "test@test.com",
      password: "password",
    })
    .expect(200);
  expect(response.get("Set-Cookie")).toBeDefined();
}); 
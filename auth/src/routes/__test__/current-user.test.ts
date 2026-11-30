import request from "supertest";
import app from "../../app.js";
import { expect, it } from "@jest/globals";


it("returns the current user", async () => {
  // const response = await request(app)
  //   .post("/api/users/signup")
  //   .send({
  //     email: "test@test.com",
  //     password: "password",
  //   })
  //   .expect(201);
  // const cookie2 = response.get("Set-Cookie");
  const cookie = await global.signin();
  const response = await request(app)
    .get("/api/users/currentuser")
    .set("Cookie", cookie ?? [])
    .expect(400);
    expect(response.body.currentUser.email).toEqual("test@test.com");
  }); 


it("returns null if not authenticated", async () => {
  const response = await request(app)
    .get("/api/users/currentuser")
    .expect(200);
  expect(response.body.currentUser).toEqual(null);
});
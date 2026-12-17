const assert = require("node:assert");
const { test, after, beforeEach, describe } = require("node:test");
const mongoose = require("mongoose");
const supertest = require("supertest");
const bcrypt = require("bcryptjs");
const app = require("../app");
const helper = require("./test_helper");
const User = require("../models/user");

const api = supertest(app);

describe("when there is initially one user in db", () => {
  beforeEach(async () => {
    await User.deleteMany({});

    const passwordHash = await bcrypt.hash("sekret", 10);
    const user = new User({ username: "root", passwordHash });

    await user.save();
  });

  describe("when creating a new user", () => {
    test("creation succeeds with a fresh username", async () => {
      const usersAtStart = await helper.usersInDb();
      const newUser = {
        username: "cuongdph4n",
        name: "Cuong Phan",
        password: "mat-khau-siu-mahn",
      };

      await api
        .post("/api/users")
        .send(newUser)
        .expect(201)
        .expect("Content-Type", /application\/json/);

      const usersAtEnd = await helper.usersInDb();
      assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1);

      const usernames = usersAtEnd.map((u) => u.username);
      assert(usernames.includes(newUser.username));
    });

    test("creation fails with proper statuscode and message if username already taken", async () => {
      const usersAtStart = await helper.usersInDb();
      const newUser = {
        username: "root",
        name: "Superuser",
        password: "superman",
      };

      const result = await api
        .post("/api/users")
        .send(newUser)
        .expect(400)
        .expect("Content-Type", /application\/json/);
      assert(result.body.error.includes("expected `username` to be unique"));

      const usersAtEnd = await helper.usersInDb();
      assert.strictEqual(usersAtEnd.length, usersAtStart.length);
    });

    test("username is required", async () => {
      const newUser = {
        name: "Superuser",
        password: "superman",
      };

      await api
        .post("/api/users")
        .send(newUser)
        .expect(400)
        .expect({ error: "Username is required." });
    });

    test("password is required", async () => {
      const newUser = {
        username: "hehehe",
        name: "Superuser",
      };

      await api
        .post("/api/users")
        .send(newUser)
        .expect(400)
        .expect({ error: "Password is required." });
    });

    test("username must be at least 3 characters long", async () => {
      const newUser = {
        username: "he",
        name: "Superuser",
        password: "superman",
      };

      await api
        .post("/api/users")
        .send(newUser)
        .expect(400)
        .expect({ error: "Username must be at least 3 characters long." });
    });

    test("password must be at least 3 characters long", async () => {
      const newUser = {
        username: "hehehe",
        name: "Superuser",
        password: "hi",
      };

      await api.post("/api/users").send(newUser).expect(400).expect({
        error: "Password must be at least 3 characters long.",
      });
    });
  });
});

after(async () => {
  await mongoose.connection.close();
});

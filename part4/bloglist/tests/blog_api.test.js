const assert = require("node:assert");
const { test, after, beforeEach, describe } = require("node:test");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const Blog = require("../models/blog");
const helper = require("./test_helper");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const api = supertest(app);

describe("when there is initially some blogs saved", () => {
  beforeEach(async () => {
    await Blog.deleteMany({});
    await Blog.insertMany(helper.initialBlogs);
  });

  test("blogs are returned as json", async () => {
    await api
      .get("/api/blogs")
      .expect(200)
      .expect("Content-Type", /application\/json/);
  });

  test("all blogs are returned", async () => {
    const response = await api.get("/api/blogs");

    assert.strictEqual(response.body.length, helper.initialBlogs.length);
  });

  test("a specific blog is within the returned blogs", async () => {
    const response = await api.get("/api/blogs");

    const titles = response.body.map((e) => e.title);
    assert(titles.includes("HTML is easy"));
  });

  test("blogs has an id property", async () => {
    const response = await api.get("/api/blogs");

    response.body.forEach((blog) => {
      assert(Object.hasOwn(blog, "id"));
      assert(!Object.hasOwn(blog, "_id"));
    });
  });

  describe("addition of a new blog", () => {
    test("a valid blog can be added", async () => {
      const newBlog = {
        title: "async/await simplifies making async calls",
        author: "Cuong",
        url: "https://example.com/blog-1",
        likes: 1,
      };

      const response = await api
        .post("/api/blogs")
        .send(newBlog)
        .expect(201)
        .expect("Content-Type", /application\/json/);

      const blogsAtEnd = await helper.blogsInDb();
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1);

      const { id, ...newBlogInDb } = blogsAtEnd.find(
        (blog) => blog.id === response.body.id,
      );
      assert.deepStrictEqual(newBlogInDb, newBlog);
    });

    test("if likes is missing, it defaults to 0", async () => {
      const newBlog = {
        title: "async/await simplifies making async calls",
        author: "Cuong",
        url: "https://example.com/blog-1",
      };

      const response = await api.post("/api/blogs").send(newBlog).expect(201);

      assert.strictEqual(response.body.likes, 0);
    });

    test("title is required when creating a blog", async () => {
      const newBlog = {
        author: "Cuong",
        url: "https://example.com/blog-1",
        likes: 1,
      };

      await api.post("/api/blogs").send(newBlog).expect(400);
    });

    test("url is required when creating a blog", async () => {
      const newBlog = {
        title: "async/await simplifies making async calls",
        author: "Cuong",
        likes: 1,
      };

      await api.post("/api/blogs").send(newBlog).expect(400);
    });
  });

  describe("updating a blog", () => {
    test("a blog's likes can be updated", async () => {
      const blogsAtStart = await helper.blogsInDb();
      const blogToUpdate = blogsAtStart[0];

      const updatedBlog = {
        ...blogToUpdate,
        likes: blogToUpdate.likes + 1,
      };

      await api
        .put(`/api/blogs/${blogToUpdate.id}`)
        .send(updatedBlog)
        .expect(200);

      const blogsAtEnd = await helper.blogsInDb();

      const updatedBlogInDb = blogsAtEnd.find(
        (blog) => blog.id === blogToUpdate.id,
      );

      assert.strictEqual(updatedBlogInDb.likes, updatedBlog.likes);
    });
  });

  describe("deletion of a blog", () => {
    test("a blog can be deleted", async () => {
      const blogsAtStart = await helper.blogsInDb();
      const blogToDelete = blogsAtStart[0];

      await api.delete(`/api/blogs/${blogToDelete.id}`).expect(204);

      const blogsAtEnd = await helper.blogsInDb();

      const ids = blogsAtEnd.map((blog) => blog.id);
      assert(!ids.includes(blogToDelete.id));

      assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1);
    });
  });
});

describe.only("when there is initially one user in db", () => {
  beforeEach(async () => {
    await User.deleteMany({});

    const passwordHash = await bcrypt.hash("sekret", 10);
    const user = new User({ username: "root", passwordHash });

    await user.save();
  });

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
      password: "salainen",
    };

    const result = await api
      .post("/api/users")
      .send(newUser)
      .expect(400)
      .expect("Content-Type", /application\/json/);

    const usersAtEnd = await helper.usersInDb();
    assert(result.body.error.includes("expected `username` to be unique"));

    assert.strictEqual(usersAtEnd.length, usersAtStart.length);
  });
});

after(async () => {
  await mongoose.connection.close();
});

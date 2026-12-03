const assert = require("node:assert");
const { test, after, beforeEach, describe } = require("node:test");
const mongoose = require("mongoose");
const supertest = require("supertest");
const bcrypt = require("bcryptjs");
const app = require("../app");
const helper = require("./test_helper");
const User = require("../models/user");
const Blog = require("../models/blog");

const api = supertest(app);

describe("when there is initially some blogs saved", () => {
  beforeEach(async () => {
    await User.deleteMany({});
    const passwordHash = await bcrypt.hash("sekret", 10);
    const user = new User({ username: "root", passwordHash });
    await user.save();

    const users = await helper.usersInDb();
    const root = users.find((user) => user.username === "root");

    await Blog.deleteMany({});
    await Blog.insertMany(
      helper.initialBlogs.map((item) => ({ ...item, user: root.id })),
    );
  });

  describe("retrieving all blogs", () => {
    test("blogs are returned as json", async () => {
      const { token } = await helper.login(api);

      await api
        .get("/api/blogs")
        .set({ Authorization: `Bearer ${token}` })
        .expect(200)
        .expect("Content-Type", /application\/json/);
    });

    test("all blogs are returned", async () => {
      const { token } = await helper.login(api);
      const response = await api
        .get("/api/blogs")
        .set({ Authorization: `Bearer ${token}` });

      assert.strictEqual(response.body.length, helper.initialBlogs.length);
    });

    test("a specific blog is returned", async () => {
      const { token } = await helper.login(api);

      const response = await api
        .get("/api/blogs")
        .set({ Authorization: `Bearer ${token}` });
      const titles = response.body.map((e) => e.title);

      assert(titles.includes("HTML is easy"));
    });

    test("blogs have an id property instead of _id", async () => {
      const { token } = await helper.login(api);

      const response = await api
        .get("/api/blogs")
        .set({ Authorization: `Bearer ${token}` });
      response.body.forEach((blog) => {
        assert(Object.hasOwn(blog, "id"));
        assert(!Object.hasOwn(blog, "_id"));
      });
    });
  });

  describe("addition of a new blog", () => {
    test("a blog cannot be created without a token", async () => {
      const newBlog = {
        title: "async/await simplifies making async calls",
        author: "Cuong",
        url: "https://the-race-to-next.vercel.app/",
        likes: 1,
      };

      await api
        .post("/api/blogs")
        .send(newBlog)
        .expect(401)
        .expect("Content-Type", /application\/json/);
    });

    test("a valid blog can be added", async () => {
      const { token } = await helper.login(api);
      const newBlog = {
        title: "async/await simplifies making async calls",
        author: "Cuong",
        url: "https://the-race-to-next.vercel.app/",
        likes: 1,
      };

      const createdBlogResponse = await api
        .post("/api/blogs")
        .set({ Authorization: `Bearer ${token}` })
        .send(newBlog)
        .expect(201)
        .expect("Content-Type", /application\/json/);

      const blogsAtEnd = await helper.blogsInDb();
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1);

      const { id, user, ...newBlogInDb } = blogsAtEnd.find(
        (blog) => blog.id === createdBlogResponse.body.id,
      );
      assert.deepStrictEqual(newBlogInDb, newBlog);
    });

    test("if likes is missing, it defaults to 0", async () => {
      const { token } = await helper.login(api);
      const newBlog = {
        title: "async/await simplifies making async calls",
        author: "Cuong",
        url: "https://example.com/blog-1",
      };

      const response = await api
        .post("/api/blogs")
        .set({ Authorization: `Bearer ${token}` })
        .send(newBlog)
        .expect(201);
      assert.strictEqual(response.body.likes, 0);
    });

    test("title is required when creating a blog", async () => {
      const { token } = await helper.login(api);
      const newBlog = {
        author: "Cuong",
        url: "https://example.com/blog-1",
        likes: 1,
      };

      await api
        .post("/api/blogs")
        .set({ Authorization: `Bearer ${token}` })
        .send(newBlog)
        .expect(400);
    });

    test("url is required when creating a blog", async () => {
      const { token } = await helper.login(api);
      const newBlog = {
        title: "async/await simplifies making async calls",
        author: "Cuong",
        likes: 1,
      };

      await api
        .post("/api/blogs")
        .set({ Authorization: `Bearer ${token}` })
        .send(newBlog)
        .expect(400);
    });
  });

  describe("updating a blog", () => {
    test("a blog's likes can be updated", async () => {
      const { token } = await helper.login(api);
      const blogsAtStart = await helper.blogsInDb();
      const blogToUpdate = blogsAtStart[0];
      const updatedBlog = {
        ...blogToUpdate,
        likes: blogToUpdate.likes + 1,
      };

      await api
        .put(`/api/blogs/${blogToUpdate.id}`)
        .set({ Authorization: `Bearer ${token}` })
        .send(updatedBlog)
        .expect(200);

      const blogsAtEnd = await helper.blogsInDb();
      const updatedBlogInDb = blogsAtEnd.find(
        (blog) => blog.id === blogToUpdate.id,
      );

      assert.strictEqual(updatedBlogInDb.likes, updatedBlog.likes);
    });
  });

  describe("deletion of a blog", async () => {
    test("a blog can be deleted", async () => {
      const { token } = await helper.login(api);
      const blogsAtStart = await helper.blogsInDb();
      const blogToDelete = blogsAtStart[0];

      await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set({ Authorization: `Bearer ${token}` })
        .expect(204);

      const blogsAtEnd = await helper.blogsInDb();
      const ids = blogsAtEnd.map((blog) => blog.id);

      assert(!ids.includes(blogToDelete.id));
      assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1);
    });
  });
});

after(async () => {
  await mongoose.connection.close();
});

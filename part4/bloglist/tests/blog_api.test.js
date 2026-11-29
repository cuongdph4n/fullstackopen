const assert = require("node:assert");
const { test, after, beforeEach } = require("node:test");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const Blog = require("../models/blog");
const helper = require("./test_helper");

const api = supertest(app);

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

test("blogs has an id property", async () => {
  const response = await api.get("/api/blogs");

  response.body.forEach((blog) => {
    assert(Object.hasOwn(blog, "id"));
    assert(!Object.hasOwn(blog, "_id"));
  });
});

test("a specific blog is within the returned blogs", async () => {
  const response = await api.get("/api/blogs");

  const titles = response.body.map((e) => e.title);
  assert(titles.includes("HTML is easy"));
});

test.only("a valid blog can be added", async () => {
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

test("a blog can be deleted", async () => {
  const blogsAtStart = await helper.blogsInDb();
  const blogToDelete = blogsAtStart[0];

  await api.delete(`/api/blogs/${blogToDelete.id}`).expect(204);

  const blogsAtEnd = await helper.blogsInDb();

  const ids = blogsAtEnd.map((blog) => blog.id);
  assert(!ids.includes(blogToDelete.id));

  assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1);
});

test("a blog's likes can be updated", async () => {
  const blogsAtStart = await helper.blogsInDb();
  const blogToUpdate = blogsAtStart[0];

  const updatedBlog = {
    ...blogToUpdate,
    likes: blogToUpdate.likes + 1,
  };

  await api.put(`/api/blogs/${blogToUpdate.id}`).send(updatedBlog).expect(200);

  const blogsAtEnd = await helper.blogsInDb();

  const updatedBlogInDb = blogsAtEnd.find(
    (blog) => blog.id === blogToUpdate.id,
  );

  assert.strictEqual(updatedBlogInDb.likes, updatedBlog.likes);
});

after(async () => {
  await mongoose.connection.close();
});

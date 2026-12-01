const blogsRouter = require("express").Router();
const Blog = require("../models/blog");
const User = require("../models/user");

blogsRouter.get("/", async (_request, response) => {
  const blogs = await Blog.find({}).populate("user", { username: 1, name: 1 });

  response.json(blogs);
});

blogsRouter.post("/", async (request, response) => {
  const body = request.body;

  if (!request.auth.id)
    return response.status(401).json({ error: "token invalid" });

  const user = await User.findById(body.userId);
  if (!user)
    return response.status(400).json({ error: "userId missing or not valid" });

  const blog = new Blog({
    title: body.title,
    author: body.author,
    url: body.url,
    likes: body.likes ?? 0,
    user: user._id,
  });

  const savedBlog = await blog.save();
  user.blogs = user.blogs.concat(savedBlog._id);
  await user.save();

  response.status(201).json(savedBlog);
});

blogsRouter.delete("/:id", async (request, response) => {
  const userId = request.auth.id;
  const blogId = request.params.id;

  if (!userId) return response.status(401).json({ error: "token invalid" });

  const user = await User.findById(userId);
  if (!user)
    return response.status(400).json({ error: "userId missing or not valid" });

  const blog = await Blog.findById(blogId);
  if (!blog) return response.status(404).end();

  if (userId !== blog.user.toString()) {
    return response.status(403).json({
      error: "You are not authorized to delete this blog",
    });
  }

  await blog.deleteOne();
  response.status(204).end();
});

blogsRouter.put("/:id", async (request, response) => {
  const userId = request.auth.id;
  const blogId = request.params.id;

  if (!userId) {
    return response.status(401).json({ error: "token invalid" });
  }

  const user = await User.findById(userId);
  if (!user) {
    return response.status(400).json({ error: "userId missing or not valid" });
  }

  const blog = await Blog.findById(blogId);
  if (!blog) return response.status(404).end();

  const { likes } = request.body;

  blog.likes = likes;

  const updatedBlog = await blog.save();
  response.json(updatedBlog);
});

module.exports = blogsRouter;

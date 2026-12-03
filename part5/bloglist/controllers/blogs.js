const blogsRouter = require("express").Router();
const Blog = require("../models/blog");
const middleware = require("../utils/middleware");

blogsRouter.get("/", async (_request, response) => {
  const blogs = await Blog.find({}).populate("user", { username: 1, name: 1 });

  response.json(blogs);
});

blogsRouter.post("/", middleware.userExtractor, async (request, response) => {
  const { user, body } = request;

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

blogsRouter.delete(
  "/:id",
  middleware.userExtractor,
  middleware.blogExtractor,
  async (request, response) => {
    const { user, blog } = request;

    if (user.id !== blog.user.toString()) {
      return response.status(403).json({
        error: "You are not authorized to delete this blog",
      });
    }

    await blog.deleteOne();
    response.status(204).end();
  },
);

blogsRouter.put(
  "/:id",
  middleware.userExtractor,
  middleware.blogExtractor,
  async (request, response) => {
    const { blog, body } = request;

    blog.likes = body.likes;

    const updatedBlog = await blog.save();
    response.json(updatedBlog);
  },
);

module.exports = blogsRouter;

const Blog = require("../models/blog");
const User = require("../models/user");

const initialBlogs = [
  {
    title: "HTML is easy",
    author: "Cuong",
    url: "https://example.com/blog-1",
    likes: 1,
  },
  {
    title: "Browser can execute only JavaScript",
    author: "Cuong",
    url: "https://example.com/blog-2",
    likes: 2,
  },
];

const nonExistingId = async () => {
  const blog = new Blog({ title: "willremovethissoon" });
  await blog.save();
  await blog.deleteOne();

  return blog._id.toString();
};

const blogsInDb = async () => {
  const blogs = await Blog.find({});
  return blogs.map((blog) => blog.toJSON());
};

const usersInDb = async () => {
  const users = await User.find({});
  return users.map((u) => u.toJSON());
};

const login = async (api) => {
  const response = await api
    .post("/api/login")
    .send({ username: "root", password: "sekret" })
    .expect(200)
    .expect("Content-Type", /application\/json/);

  return response.body;
};

module.exports = {
  initialBlogs,
  nonExistingId,
  blogsInDb,
  usersInDb,
  login,
};

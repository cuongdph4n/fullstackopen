const { expressjwt } = require("express-jwt");
const logger = require("./logger");
const User = require("../models/user");
const Blog = require("../models/blog");

const requestLogger = (request, _response, next) => {
  logger.info("Method:", request.method);
  logger.info("Path:  ", request.path);
  logger.info("Body:  ", request.body);
  logger.info("---");
  next();
};

const unknownEndpoint = (_request, response) => {
  response.status(404).send({ error: "unknown endpoint" });
};

const errorHandler = (error, _request, response, next) => {
  logger.error(error.message);

  if (error.name === "CastError") {
    return response.status(400).send({ error: "malformatted id" });
  } else if (error.name === "ValidationError") {
    if (error.message.includes("username") && error.message.includes("shorter"))
      return response
        .status(400)
        .json({ error: "Username must be at least 3 characters long." });
    return response.status(400).json({ error: error.message });
  } else if (
    error.name === "MongoServerError" &&
    error.message.includes("E11000 duplicate key error")
  ) {
    return response
      .status(400)
      .json({ error: "expected `username` to be unique" });
  } else if (error.name === "UnauthorizedError") {
    return response.status(401).json({ error: error.message });
  }

  next(error);
};

const tokenValidator = expressjwt({
  secret: process.env.SECRET,
  algorithms: ["HS256"],
}).unless({
  path: ["/api/login", { url: "/api/users", methods: ["POST"] }],
});

const userExtractor = async (request, response, next) => {
  const userId = request.auth.id;
  if (!userId) {
    return response.status(401).json({ error: "token invalid" });
  }

  const user = await User.findById(userId);
  if (!user) {
    return response.status(400).json({ error: "userId missing or not valid" });
  }

  request.user = user;
  next();
};

const blogExtractor = async (request, response, next) => {
  const blogId = request.params.id;
  const blog = await Blog.findById(blogId);

  if (!blog) {
    return response.status(404).end();
  }

  request.blog = blog;
  next();
};

module.exports = {
  requestLogger,
  unknownEndpoint,
  errorHandler,
  tokenValidator,
  userExtractor,
  blogExtractor,
};

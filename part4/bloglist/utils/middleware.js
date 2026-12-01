const logger = require("./logger");
const { expressjwt } = require("express-jwt");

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

module.exports = {
  requestLogger,
  unknownEndpoint,
  errorHandler,
  tokenValidator,
};

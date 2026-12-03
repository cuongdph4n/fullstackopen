require("dotenv").config();
const mongoose = require("mongoose");
const Blog = require("./models/blog");

const url = process.env.TEST_MONGODB_URI;

mongoose.connect(url, { family: 4 });

if (process.argv.length < 3) {
  Blog.find({})
    .then((blogs) => {
      console.log("bloglist:");
      blogs.forEach(({ title, author, url, likes }) => {
        console.log(`${title} ${author} ${url} ${likes} `);
      });
    })
    .catch((error) => {
      console.log({ [error.name]: error.message });
    })
    .finally(() => mongoose.connection.close());
}

if (process.argv.length < 6) {
  mongoose.connection.close();
  throw new Error(
    "Please provide the required parameters in this order: title, url, author (optional), likes (optional).",
  );
}

if (process.argv.length === 6) {
  const title = process.argv[2];
  const url = process.argv[3];
  const author = process.argv[4];
  const likes = process.argv[5];

  const blog = new Blog({
    title,
    author,
    url,
    likes,
  });

  blog
    .save()
    .then(() => {
      console.log(`added ${title} url ${url} to bloglist`);
    })
    .catch((error) => {
      console.log({ [error.name]: error.message });
    })
    .finally(() => mongoose.connection.close());
}

require("dotenv").config();
const mongoose = require("mongoose");
const Blog = require("./models/blog");

const url = process.env.TEST_MONGODB_URI;

mongoose.connect(url, { family: 4 });

if (process.argv.length === 3) {
  Blog.find({}).then((blogs) => {
    console.log("bloglist:");
    blogs.forEach(({ title, author, url, likes }) => {
      console.log(`${title} ${author} ${url} ${likes} `);
    });
    mongoose.connection.close();
  });
}

if (process.argv.length === 6) {
  const title = process.argv[2];
  const author = process.argv[3];
  const url = process.argv[4];
  const likes = process.argv[5];

  const blog = new Blog({
    title,
    author,
    url,
    likes,
  });

  blog.save().then(() => {
    console.log(`added ${title} url ${url} to bloglist`);
    mongoose.connection.close();
  });
}

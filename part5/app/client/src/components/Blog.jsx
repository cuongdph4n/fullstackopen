import { Link } from "react-router-dom";

const Blog = ({ blog }) => (
  <Link to={`/blogs/${blog.id}`}>
    {blog.title} by {blog.author}
  </Link>
);

export default Blog;

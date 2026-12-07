import Blog from "./Blog";
import BlogForm from "./BlogForm";
import Togglable from "./Togglable";

const Blogs = ({ user, blogFormRef, createBlog, blogs }) => (
  <div>
    {user && <p>{user.name} logged in</p>}
    <h2>blogs</h2>
    {user && (
      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={createBlog} />
      </Togglable>
    )}
    <ul>
      {blogs.map((blog) => (
        <li key={blog.id}>
          <Blog blog={blog} />
        </li>
      ))}
    </ul>
  </div>
);

export default Blogs;

import Blog from "./Blog";
import BlogForm from "./BlogForm";
import Togglable from "./Togglable";

const Blogs = ({ user, blogFormRef, createBlog, blogs, onLike, onDelete }) => (
  <div>
    {user && <p>{user.name} logged in</p>}
    <h2>blogs</h2>
    {user && (
      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={createBlog} />
      </Togglable>
    )}
    {blogs.map((blog) => (
      <Blog
        key={blog.id}
        blog={blog}
        onLike={onLike}
        onDelete={onDelete}
        canLike={Boolean(user)}
        canDelete={Boolean(user) && blog.user?.username === user.username}
      />
    ))}
  </div>
);

export default Blogs;

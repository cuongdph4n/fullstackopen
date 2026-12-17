import Blog from "./Blog";

const Blogs = ({ user, blogs }) => {
  return (
    <div>
      {user && <p>{user.name} logged in</p>}
      <h2>blogs</h2>
      <ul>
        {blogs.map((blog) => (
          <li key={blog.id}>
            <Blog blog={blog} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Blogs;

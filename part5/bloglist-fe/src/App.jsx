import { useEffect, useRef, useState } from "react";
import Blog from "./components/Blog";
import BlogForm from "./components/BlogForm";
import FormField from "./components/FormField";
import Notification from "./components/Notification";
import Togglable from "./components/Togglable";
import blogService from "./services/blogs";
import loginService from "./services/login";

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem("loggedBlogappUser");
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null;
  });
  const [notification, setNotification] = useState(null);
  const blogFormRef = useRef(null);

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const user = await loginService.login(loginData);
      window.localStorage.setItem("loggedBlogappUser", JSON.stringify(user));
      blogService.setToken(user.token);

      setUser(user);
      setLoginData({ username: "", password: "" });
    } catch {
      showNotification("wrong username or password", "error");
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem("loggedBlogappUser");
    setUser(null);
    blogService.setToken(null);
  };

  const addBlog = async (blog) => {
    const createdBlog = await blogService.create(blog);

    setBlogs((currentBlogs) =>
      currentBlogs.concat({
        ...createdBlog,
        user: {
          id: createdBlog.user,
          username: user.username,
          name: user.name,
        },
      }),
    );
    showNotification(
      `a new blog ${createdBlog.title} by ${createdBlog?.author ?? ""} added`,
    );
    blogFormRef.current.toggleVisibility();
  };

  const likeBlog = async (blog) => {
    const updatedBlogData = {
      likes: blog.likes + 1,
      author: blog.author,
      title: blog.title,
      url: blog.url,
    };

    try {
      const updatedBlog = await blogService.update(blog.id, updatedBlogData);

      setBlogs((currentBlogs) =>
        currentBlogs.map((currentBlog) =>
          currentBlog.id === updatedBlog.id ? updatedBlog : currentBlog,
        ),
      );
    } catch {
      showNotification("Could not update blog likes", "error");
    }
  };

  const deleteBlog = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}`,
    );
    if (!confirmed) return;

    try {
      await blogService.remove(blog.id);

      setBlogs((currentBlogs) =>
        currentBlogs.filter((currentBlog) => currentBlog.id !== blog.id),
      );
      showNotification(`Removed ${blog.title}`);
    } catch (error) {
      showNotification(
        error.response?.data?.error ?? "Could not remove blog",
        "error",
      );
    }
  };

  const handleChange =
    (setState) =>
    ({ target }) => {
      setState((prev) => ({
        ...prev,
        [target.name]: target.value,
      }));
    };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
  };

  useEffect(() => {
    if (!user) return;

    (async () => {
      blogService.setToken(user.token);
      const blogs = await blogService.getAll();
      setBlogs(blogs);
    })();
  }, [user]);

  useEffect(() => {
    if (!notification) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => clearTimeout(timeoutId);
  }, [notification]);

  const loginForm = () => (
    <form onSubmit={handleLogin}>
      {["username", "password"].map((field) => (
        <FormField
          key={field}
          name={field}
          type={field === "password" ? "password" : "text"}
          value={loginData[field]}
          onChange={handleChange(setLoginData)}
        />
      ))}
      <button type="submit">login</button>
    </form>
  );

  const sortedBlogs = [...blogs].sort(
    (first, second) => (second.likes ?? 0) - (first.likes ?? 0),
  );

  return (
    <div>
      <Notification
        message={notification?.message ?? null}
        type={notification?.type}
      />

      <h2>{user ? "blogs" : "log in to application"}</h2>

      {!user && loginForm()}
      {user && (
        <div>
          <p>
            {user.name} logged in{" "}
            <button type="button" onClick={handleLogout}>
              logout
            </button>
          </p>
          <Togglable buttonLabel="create new blog" ref={blogFormRef}>
            <BlogForm createBlog={addBlog} />
          </Togglable>
          {sortedBlogs.map((blog) => (
            <Blog
              key={blog.id}
              blog={blog}
              onLike={likeBlog}
              onDelete={deleteBlog}
              canDelete={blog.user.username === user.username}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default App;

import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import BlogForm from "./components/BlogForm";
import Blogs from "./components/Blogs";
import BlogView from "./components/BlogView";
import Login from "./components/Login";
import Notification from "./components/Notification";
import blogService from "./services/blogs";
import loginService from "./services/login";

const App = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem("loggedBlogappUser");
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null;
  });
  const [notification, setNotification] = useState(null);

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const user = await loginService.login(loginData);
      window.localStorage.setItem("loggedBlogappUser", JSON.stringify(user));
      blogService.setToken(user.token);

      setUser(user);
      setLoginData({ username: "", password: "" });
      navigate("/");
    } catch {
      showNotification("wrong username or password", "error");
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem("loggedBlogappUser");
    setUser(null);
    blogService.setToken(null);
    navigate("/");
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
    navigate("/");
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
          currentBlog.id === updatedBlog.id
            ? { ...updatedBlog, user: currentBlog.user }
            : currentBlog,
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
      navigate("/");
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

  const sortedBlogs = [...blogs].sort(
    (first, second) => (second.likes ?? 0) - (first.likes ?? 0),
  );

  const padding = {
    padding: 5,
  };

  return (
    <div>
      <nav>
        <Link style={padding} to="/">
          blogs
        </Link>
        {user ? (
          <>
            <Link style={padding} to="/create">
              new blog
            </Link>
            <button type="button" onClick={handleLogout}>
              logout
            </button>
          </>
        ) : (
          <Link style={padding} to="/login">
            login
          </Link>
        )}
      </nav>
      <Notification
        message={notification?.message ?? null}
        type={notification?.type}
      />

      <Routes>
        <Route
          path="/"
          element={
            user ? (
              <Blogs user={user} blogs={sortedBlogs} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Login
                loginData={loginData}
                onLogin={handleLogin}
                onChange={handleChange(setLoginData)}
              />
            )
          }
        />
        <Route
          path="/create"
          element={
            user ? (
              <BlogForm createBlog={addBlog} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/blogs/:id"
          element={
            user ? (
              <BlogView
                blogs={blogs}
                user={user}
                onLike={likeBlog}
                onDelete={deleteBlog}
                canLike={Boolean(user)}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;

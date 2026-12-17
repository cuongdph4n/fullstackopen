import { AppBar, Button, Container, Toolbar, Typography } from "@mui/material";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Notification from "./components/Notification";
import blogService from "./services/blogs";
import loginService from "./services/login";

const BlogForm = lazy(() => import("./components/BlogForm"));
const Blogs = lazy(() => import("./components/Blogs"));
const BlogView = lazy(() => import("./components/BlogView"));
const Login = lazy(() => import("./components/Login"));

const App = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem("loggedBlogappUser");
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null;
  });
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((message, type = "success") => {
    setNotification({ message, type });
  }, []);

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
    try {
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
      return true;
    } catch (error) {
      showNotification(
        error.response?.data?.error ?? "Could not create blog",
        "error",
      );
      return false;
    }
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

  useEffect(() => {
    if (!user) return;

    (async () => {
      blogService.setToken(user.token);
      try {
        const blogs = await blogService.getAll();
        setBlogs(blogs);
      } catch (error) {
        showNotification(
          error.response?.data?.error ?? "Could not load blogs",
          "error",
        );
      }
    })();
  }, [user, showNotification]);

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

  const style = { "&:hover": { bgcolor: "rgba(255,255,255,0.3)" } };

  return (
    <Container>
      <AppBar position="static">
        <Toolbar sx={{ flexGrow: 1 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Blog App
          </Typography>
          <Button color="inherit" component={Link} sx={style} to="/">
            blogs
          </Button>
          {user ? (
            <>
              <Button color="inherit" component={Link} sx={style} to="/create">
                new blog
              </Button>
              <Button color="inherit" onClick={handleLogout} sx={style}>
                logout
              </Button>
            </>
          ) : (
            <Button color="inherit" component={Link} sx={style} to="/login">
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Notification
        message={notification?.message ?? null}
        type={notification?.type}
      />

      <ErrorBoundary>
        <Suspense fallback={<Typography role="status">Loading...</Typography>}>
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
            <Route
              path="*"
              element={<ErrorBoundary message="404 - Page not found" />}
            />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Container>
  );
};

export default App;

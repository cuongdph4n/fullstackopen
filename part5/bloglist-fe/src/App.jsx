import { useEffect, useState } from "react";
import Blog from "./components/Blog";
import FormField from "./components/FormField";
import Notification from "./components/Notification";
import blogService from "./services/blogs";
import loginService from "./services/login";

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [newBlog, setNewBlog] = useState({ title: "", author: "", url: "" });
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [user, setUser] = useState(null);
  const [notification, setNotification] = useState(null);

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
  };

  const addBlog = async (event) => {
    event.preventDefault();

    const createdBlog = await blogService.create(newBlog);
    showNotification(
      `a new blog ${createdBlog.title} by ${createdBlog?.author ?? ""} added`,
    );

    setBlogs(blogs.concat(createdBlog));
    setNewBlog({ title: "", author: "", url: "" });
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
    (async () => {
      if (!user) return;

      const blogs = await blogService.getAll();
      setBlogs(blogs);
    })();
  }, [user]);

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem("loggedBlogappUser");
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON);
      setUser(user);
      blogService.setToken(user.token);
    }
  }, []);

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

  const blogForm = () => (
    <div>
      <h2>create new</h2>
      <form onSubmit={addBlog}>
        {["title", "author", "url"].map((field) => (
          <FormField
            key={field}
            name={field}
            value={newBlog[field]}
            onChange={handleChange(setNewBlog)}
          />
        ))}
        <button type="submit">create</button>
      </form>
    </div>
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
            {user.name} logged in
            <button type="button" onClick={handleLogout}>
              logout
            </button>
          </p>
          {blogForm()}
          {blogs.map((blog) => (
            <Blog key={blog.id} blog={blog} />
          ))}
        </div>
      )}
    </div>
  );
};

export default App;

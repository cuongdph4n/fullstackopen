import { useEffect, useState } from "react";
import Blog from "./components/Blog";
import FormField from "./components/FormField";
import Notification from "./components/Notification";
import blogService from "./services/blogs";
import loginService from "./services/login";

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [newBlog, setNewBlog] = useState({ title: "", author: "", url: "" });
  const [errorMessage, setErrorMessage] = useState(null);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [user, setUser] = useState(null);

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const user = await loginService.login(loginData);
      window.localStorage.setItem("loggedBlogappUser", JSON.stringify(user));
      blogService.setToken(user.token);

      setUser(user);
      setLoginData({ username: "", password: "" });
    } catch {
      setErrorMessage("wrong credentials");
      setTimeout(() => {
        setErrorMessage(null);
      }, 5000);
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem("loggedBlogappUser");
    setUser(null);
  };

  const addBlog = (event) => {
    event.preventDefault();

    blogService.create(newBlog).then((returnedBlog) => {
      setBlogs(blogs.concat(returnedBlog));
      setNewBlog({ title: "", author: "", url: "" });
    });
  };

  const handleBlogChange = ({ target }) => {
    setNewBlog((prev) => ({
      ...prev,
      [target.name]: target.value,
    }));
  };

  const handleLoginChange = ({ target }) => {
    setLoginData((prev) => ({
      ...prev,
      [target.name]: target.value,
    }));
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

  const loginForm = () => (
    <form onSubmit={handleLogin}>
      {["username", "password"].map((field) => (
        <FormField
          key={field}
          name={field}
          type={field === "password" ? "password" : "text"}
          value={loginData[field]}
          onChange={handleLoginChange}
        />
      ))}
      <button type="submit">login</button>
    </form>
  );

  const blogForm = () => (
    <div>
      <h2>Create New</h2>
      <form onSubmit={addBlog}>
        {["title", "author", "url"].map((field) => (
          <FormField
            key={field}
            name={field}
            value={newBlog[field]}
            onChange={handleBlogChange}
          />
        ))}
        <button type="submit">save</button>
      </form>
    </div>
  );

  return (
    <div>
      <Notification message={errorMessage} />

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

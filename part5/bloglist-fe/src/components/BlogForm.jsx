import { useState } from "react";
import FormField from "./FormField";

const BlogForm = ({ createBlog }) => {
  const [blog, setBlog] = useState({ title: "", author: "", url: "" });

  const handleChange = ({ target }) => {
    setBlog((currentBlog) => ({
      ...currentBlog,
      [target.name]: target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await createBlog(blog);
    setBlog({ title: "", author: "", url: "" });
  };

  return (
    <div>
      <h2>create new</h2>

      <form onSubmit={handleSubmit}>
        {["title", "author", "url"].map((field) => (
          <FormField
            key={field}
            name={field}
            value={blog[field]}
            onChange={handleChange}
          />
        ))}
        <button type="submit">create</button>
      </form>
    </div>
  );
};

export default BlogForm;

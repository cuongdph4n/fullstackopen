import { Box, Button } from "@mui/material";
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
    const created = await createBlog(blog);
    if (created === false) return;

    setBlog({ title: "", author: "", url: "" });
  };

  return (
    <div>
      <h2>create new</h2>

      <Box
        component="form"
        sx={{ "& .MuiTextField-root": { my: 1, width: "50ch" } }}
        noValidate
        autoComplete="off"
        onSubmit={handleSubmit}
      >
        {["title", "author", "url"].map((field) => (
          <FormField
            key={field}
            name={field}
            value={blog[field]}
            onChange={handleChange}
            size="small"
          />
        ))}
        <Button variant="contained" type="submit" style={{ marginTop: 10 }}>
          create
        </Button>
      </Box>
    </div>
  );
};

export default BlogForm;

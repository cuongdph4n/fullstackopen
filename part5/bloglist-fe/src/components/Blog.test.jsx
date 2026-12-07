import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Blog from "./Blog";

describe("Blog", () => {
  test("links the blog title and author to its detail view", () => {
    const blog = {
      id: "blog-1",
      title: "Testing React applications",
      author: "Ada Lovelace",
    };

    render(
      <MemoryRouter>
        <Blog blog={blog} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("link", {
        name: "Testing React applications by Ada Lovelace",
      }),
    ).toHaveAttribute("href", "/blogs/blog-1");
  });
});

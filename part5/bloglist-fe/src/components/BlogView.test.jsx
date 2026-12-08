import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BlogView from "./BlogView";

const blog = {
  id: "blog-1",
  title: "The Single Responsibility Principle",
  author: "Robert C. Martin",
  url: "https://example.com/srp",
  likes: 3,
  user: { username: "matti", name: "Matti Luukkainen" },
};

const renderBlogView = (user, handlers = {}, canLike = true) =>
  render(
    <MemoryRouter initialEntries={["/blogs/blog-1"]}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={
            <BlogView
              blogs={[blog]}
              user={user}
              onLike={handlers.onLike ?? (() => {})}
              onDelete={handlers.onDelete ?? (() => {})}
              canLike={canLike}
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  );

describe("BlogView", () => {
  test("shows the blog information, link, likes, and owner", () => {
    renderBlogView({ username: "matti" });

    expect(
      screen.getByRole("heading", {
        name: "The Single Responsibility Principle",
      }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: blog.url })).toHaveAttribute(
      "href",
      blog.url,
    );
    expect(screen.getByText("by Robert C. Martin")).toBeVisible();
    expect(screen.getByText("3 likes")).toBeVisible();
    expect(screen.getByText("Added by Matti Luukkainen")).toBeVisible();
    expect(screen.getByRole("button", { name: "remove" })).toBeVisible();
  });

  test("allows liking but hides remove for a different user", () => {
    const onLike = vi.fn();
    renderBlogView({ username: "other" }, { onLike });

    fireEvent.click(screen.getByRole("button", { name: "like" }));

    expect(onLike).toHaveBeenCalledWith(blog);
    expect(screen.queryByRole("button", { name: "remove" })).toBeNull();
  });

  test("hides the like button when liking is disabled", () => {
    renderBlogView({ username: "matti" }, {}, false);

    expect(screen.queryByRole("button", { name: "like" })).toBeNull();
  });
});

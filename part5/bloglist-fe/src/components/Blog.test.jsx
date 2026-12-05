import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Blog from "./Blog";

describe("Blog", () => {
  test("renders title and author but not URL or likes by default", () => {
    const blog = {
      title: "Testing React applications",
      author: "Ada Lovelace",
      url: "https://example.com/testing-react",
      likes: 5,
    };

    render(
      <Blog
        blog={blog}
        onLike={() => {}}
        onDelete={() => {}}
        canDelete={false}
      />,
    );

    expect(
      screen.getByText("Testing React applications by Ada Lovelace"),
    ).toBeVisible();
    expect(screen.queryByText(blog.url)).not.toBeInTheDocument();
    expect(screen.queryByText(`likes ${blog.likes}`)).not.toBeInTheDocument();
  });

  test("renders URL and likes after the view button is clicked", async () => {
    const blog = {
      title: "Testing React applications",
      author: "Ada Lovelace",
      url: "https://example.com/testing-react",
      likes: 5,
    };

    render(
      <Blog
        blog={blog}
        onLike={() => {}}
        onDelete={() => {}}
        canDelete={false}
      />,
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "view" }));

    expect(screen.getByText(blog.url)).toBeVisible();
    expect(screen.getByText(`likes ${blog.likes}`)).toBeVisible();
  });

  test("calls the like handler twice when the like button is clicked twice", async () => {
    const blog = {
      title: "Testing React applications",
      author: "Ada Lovelace",
      url: "https://example.com/testing-react",
      likes: 5,
    };
    const onLike = vi.fn();

    render(
      <Blog
        blog={blog}
        onLike={onLike}
        onDelete={() => {}}
        canDelete={false}
      />,
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "view" }));
    const likeButton = screen.getByRole("button", { name: "like" });

    await user.click(likeButton);
    await user.click(likeButton);

    expect(onLike).toHaveBeenCalledTimes(2);
  });
});

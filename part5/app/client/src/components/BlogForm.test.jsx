import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BlogForm from "./BlogForm";

describe("BlogForm", () => {
  test("calls createBlog with the entered details", async () => {
    const createBlog = vi.fn().mockResolvedValue(undefined);

    render(<BlogForm createBlog={createBlog} />);

    const user = userEvent.setup();
    await user.type(
      screen.getByRole("textbox", { name: "title" }),
      "Testing React applications",
    );
    await user.type(
      screen.getByRole("textbox", { name: "author" }),
      "Ada Lovelace",
    );
    await user.type(
      screen.getByRole("textbox", { name: "url" }),
      "https://example.com/testing-react",
    );

    await user.click(screen.getByRole("button", { name: "create" }));

    expect(createBlog).toHaveBeenCalledWith({
      title: "Testing React applications",
      author: "Ada Lovelace",
      url: "https://example.com/testing-react",
    });
  });

  test("keeps the entered details when blog creation fails", async () => {
    const createBlog = vi.fn().mockResolvedValue(false);

    render(<BlogForm createBlog={createBlog} />);

    const title = screen.getByRole("textbox", { name: "title" });
    const user = userEvent.setup();
    await user.type(title, "Failed blog");
    await user.click(screen.getByRole("button", { name: "create" }));

    expect(title).toHaveValue("Failed blog");
  });
});

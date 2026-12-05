import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import BlogForm from "./BlogForm";

describe("BlogForm", () => {
  test("calls createBlog with the entered details", async () => {
    const createBlog = vi.fn().mockResolvedValue(undefined);

    render(<BlogForm createBlog={createBlog} />);

    fireEvent.change(screen.getByRole("textbox", { name: "title" }), {
      target: { value: "Testing React applications" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "author" }), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "url" }), {
      target: { value: "https://example.com/testing-react" },
    });

    fireEvent.click(screen.getByRole("button", { name: "create" }));

    await waitFor(() => {
      expect(createBlog).toHaveBeenCalledWith({
        title: "Testing React applications",
        author: "Ada Lovelace",
        url: "https://example.com/testing-react",
      });
    });
  });
});

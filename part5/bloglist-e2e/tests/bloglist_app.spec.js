const { test, expect, beforeEach, describe } = require("@playwright/test");
const { createBlog, loginWith } = require("./helper");

describe("Blog app", () => {
  beforeEach(async ({ page, request }) => {
    await request.post("/api/testing/reset");
    await request.post("/api/users", {
      data: {
        name: "Cuong Phan",
        username: "testbycuong",
        password: "Test!@#$140"
      }
    });

    await page.goto("/");
  });

  test("Login form is shown", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "log in to application" })
    ).toBeVisible();
    await expect(page.getByLabel("username")).toBeVisible();
    await expect(page.getByLabel("password")).toBeVisible();
    await expect(page.getByRole("button", { name: "login" })).toBeVisible();
  });

  describe("Login", () => {
    test("succeeds with correct credentials", async ({ page }) => {
      await loginWith(page, "testbycuong", "Test!@#$140");

      await expect(page.getByRole("heading", { name: "blogs" })).toBeVisible();
      await expect(page.getByText("Cuong Phan logged in")).toBeVisible();
      await expect(page.getByRole("button", { name: "logout" })).toBeVisible();
    });

    test("fails with an incorrect password", async ({ page }) => {
      await loginWith(page, "testbycuong", "wrong-password");

      await expect(page.getByText("wrong username or password")).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "log in to application" })
      ).toBeVisible();
    });

    test("fails with an incorrect username", async ({ page }) => {
      await loginWith(page, "wrong-username", "Test!@#$140");

      await expect(page.getByText("wrong username or password")).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "log in to application" })
      ).toBeVisible();
    });
  });

  describe("When logged in", () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, "testbycuong", "Test!@#$140");
    });

    test("a new blog can be created", async ({ page }) => {
      const blog = {
        title: "Testing with Playwright",
        author: "Cuong Phan",
        url: "https://example.com/testing-with-playwright"
      };

      await createBlog(page, blog);

      await expect(
        page.getByText(`${blog.title} by ${blog.author}`, { exact: true })
      ).toBeVisible();
    });

    test("a blog can be liked", async ({ page }) => {
      await createBlog(page, {
        title: "Testing likes with Playwright",
        author: "Cuong Phan",
        url: "https://example.com/testing-likes"
      });

      await page
        .getByRole("link", {
          name: "Testing likes with Playwright by Cuong Phan",
          exact: true
        })
        .click();
      await expect(page.getByText("0 likes", { exact: true })).toBeVisible();

      await page.getByRole("button", { name: "like" }).click();

      await expect(page.getByText("1 likes", { exact: true })).toBeVisible();
    });

    test("the user who added a blog can delete it", async ({ page }) => {
      const blog = {
        title: "Testing deletion with Playwright",
        author: "Cuong Phan",
        url: "https://example.com/testing-deletion"
      };

      await createBlog(page, blog);
      await page
        .getByRole("link", {
          name: `${blog.title} by ${blog.author}`,
          exact: true
        })
        .click();
      await expect(page.getByRole("button", { name: "remove" })).toBeVisible();

      page.once("dialog", (dialog) => dialog.accept());
      await page.getByRole("button", { name: "remove" }).click();
      await page.waitForURL((url) => url.pathname === "/");

      await expect(
        page.getByText(`${blog.title} by ${blog.author}`, { exact: true })
      ).toBeHidden();
    });

    test("only the user who added a blog sees its delete button", async ({
      page,
      request
    }) => {
      const blog = {
        title: "Testing blog ownership with Playwright",
        author: "Cuong Phan",
        url: "https://example.com/testing-blog-ownership"
      };

      await request.post("/api/users", {
        data: {
          name: "Other User",
          username: "otheruser",
          password: "Other!@#$140"
        }
      });

      await createBlog(page, blog);
      await page
        .getByRole("link", {
          name: `${blog.title} by ${blog.author}`,
          exact: true
        })
        .click();
      await expect(page.getByRole("button", { name: "remove" })).toBeVisible();

      await page.getByRole("button", { name: "logout" }).click();
      await loginWith(page, "otheruser", "Other!@#$140");
      await expect(
        page.getByText(`${blog.title} by ${blog.author}`, { exact: true })
      ).toBeVisible();

      await page
        .getByRole("link", {
          name: `${blog.title} by ${blog.author}`,
          exact: true
        })
        .click();
      await expect(page.getByRole("button", { name: "remove" })).toHaveCount(0);
    });

    test("blogs are ordered by likes, highest first", async ({ page }) => {
      const blogs = [
        {
          title: "Most liked blog",
          author: "Cuong Phan",
          url: "https://example.com/most-liked"
        },
        {
          title: "Second most liked blog",
          author: "Cuong Phan",
          url: "https://example.com/second-most-liked"
        },
        {
          title: "Least liked blog",
          author: "Cuong Phan",
          url: "https://example.com/least-liked"
        }
      ];

      for (const blog of blogs) {
        await createBlog(page, blog);
      }

      const addLikes = async (blog, count) => {
        await page
          .getByRole("link", {
            name: `${blog.title} by ${blog.author}`,
            exact: true
          })
          .click();

        for (
          let expectedLikes = 1;
          expectedLikes <= count;
          expectedLikes += 1
        ) {
          await page.getByRole("button", { name: "like" }).click();

          await expect(
            page.getByText(`${expectedLikes} likes`, { exact: true })
          ).toBeVisible();
        }

        await page.getByRole("link", { name: "blogs" }).click();
      };

      await addLikes(blogs[0], 2);
      await addLikes(blogs[1], 1);

      const displayedBlogs = await page.locator("ul li a").allTextContents();

      expect(displayedBlogs).toEqual(
        blogs.map((blog) => `${blog.title} by ${blog.author}`)
      );
    });
  });
});

const loginWith = async (page, username, password) => {
  await page.getByLabel("username").fill(username);
  await page.getByLabel("password").fill(password);
  await page.getByRole("button", { name: "login" }).click();
};

const createBlog = async (page, { title, author, url }) => {
  await page.getByRole("link", { name: "new blog", exact: true }).click();
  await page.getByLabel("title").fill(title);
  await page.getByLabel("author").fill(author);
  await page.getByLabel("url").fill(url);
  await page.getByRole("button", { name: "create", exact: true }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await page.getByText(`${title} by ${author}`, { exact: true }).waitFor();
};

export { createBlog, loginWith };

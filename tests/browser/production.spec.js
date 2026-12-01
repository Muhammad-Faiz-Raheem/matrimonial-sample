import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pages } from "../../shared/pages.js";
test("HTTPS login, admin save, distinct browser read, logout across instances", async ({
  page,
  browser,
}) => {
  await page.goto("/admin/seo");
  await expect(page).toHaveURL(/admin\/login/);
  await page
    .getByLabel("Password", { exact: true })
    .fill("local-acceptance-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/admin\/seo$/);
  const cookies = await page.context().cookies();
  expect(cookies.find((c) => c.name === "mehr_admin_session")).toMatchObject({
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
  });
  const select = page.getByLabel("Page to edit");
  await select.selectOption("personal");
  const title = page.getByLabel("Search title");
  await expect(title).toHaveValue(/Personal/);
  const original = await title.inputValue();
  await title.fill(original + " QA");
  await page.getByRole("button", { name: "Save page" }).click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  const visitor = await browser.newContext({ ignoreHTTPSErrors: true });
  const view = await visitor.newPage();
  await view.goto("https://127.0.0.1:38445/services/personal-matchmaking");
  await expect(view).toHaveTitle(/QA/);
  await visitor.close();
  await title.fill(original);
  await page.getByRole("button", { name: "Save page" }).click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/admin\/login/);
  expect((await page.request.get("/api/admin/settings")).status()).toBe(401);
});
test("public and admin routes reflow; default pages pass automated accessibility checks", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await page
    .getByLabel("Password", { exact: true })
    .fill("local-acceptance-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  for (const route of [
    ...Object.values(pages).map((p) => p.path),
    "/admin/login",
    "/admin",
    "/admin/seo",
    "/admin/history",
  ]) {
    await page.goto(route);
    for (const width of [
      320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920,
    ]) {
      await page.setViewportSize({ width, height: width > 1000 ? 800 : 680 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        route + " at " + width,
      ).toBe(true);
    }
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      route,
    ).toEqual([]);
  }
});

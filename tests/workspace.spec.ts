import { test, expect } from "@playwright/test";

test("navigation and demo session persist after refresh", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /find a better way/i }),
  ).toBeVisible();
  const first = await page.request.get("/api/session");
  expect(first.ok()).toBeTruthy();
  const id = (await first.json()).sessionId;
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/profile-desktop.png",
    fullPage: true,
  });
  await page.reload();
  const again = await page.request.get("/api/session");
  expect((await again.json()).sessionId).toBe(id);
});

test("separate browser contexts receive distinct sessions", async ({
  browser,
}) => {
  const a = await browser.newContext();
  const b = await browser.newContext();
  try {
    const ar = await a.request.get("/api/session");
    const br = await b.request.get("/api/session");
    expect((await ar.json()).sessionId).not.toBe((await br.json()).sessionId);
  } finally {
    await a.close();
    await b.close();
  }
});

test("reset replaces the demo session", async ({ page }) => {
  await page.goto("/profile");
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();
  const before = (await (await page.request.get("/api/session")).json())
    .sessionId;
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset my demo" }).click();
  await expect(
    page.getByRole("heading", { name: /find a better way/i }),
  ).toBeVisible();
  const after = (await (await page.request.get("/api/session")).json())
    .sessionId;
  expect(after).not.toBe(before);
});

test("mobile navigation stays usable without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Outreach", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Outreach" })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.screenshot({
    path: "test-results/outreach-mobile.png",
    fullPage: true,
  });
});

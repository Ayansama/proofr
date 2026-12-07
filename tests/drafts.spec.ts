import { expect, test } from "@playwright/test";

test.setTimeout(120000);
const slow = expect.configure({ timeout: 25000 });

test("draft, edit, cache, preview, replace, and isolate", async ({ page, browser }) => {
  await page.goto("/profile");
  await slow(page.getByRole("textbox", { name: "Skills" })).toBeVisible();
  await page.getByRole("textbox", { name: "Skills" }).fill("TypeScript\nPostgreSQL");
  await page.getByRole("textbox", { name: "Sectors and interests" }).fill("Payments");
  await page.getByRole("textbox", { name: "Target roles" }).fill("Software Engineering Intern");
  await page.getByRole("button", { name: "Save confirmed profile" }).click();
  await slow(page.getByRole("status")).toContainText("Profile saved");
  await page.getByRole("link", { name: "See founder matches" }).click();
  await slow(page.getByRole("button", { name: /Akash Sinha Cashfree Payments/ })).toBeVisible();
  await page.getByRole("button", { name: /Akash Sinha Cashfree Payments/ }).click();
  await page.getByRole("link", { name: "Prepare a draft" }).click();
  await slow(page.getByRole("button", { name: "Prepare draft for selected founder" })).toBeVisible();
  await page.getByRole("button", { name: "Prepare draft for selected founder" }).click();
  await slow(page.locator(".drafts-header")).toContainText(/Template fallback|Generated with/);
  await slow(page.locator(".drafts-evidence")).toContainText("Facts to check");
  const id = (await (await page.request.get("/api/drafts")).json()).drafts[0].id;
  const other = await browser.newContext();
  try {
    await other.request.get("/api/session");
    const denied = await other.request.get(`/api/drafts/${id}`);
    expect(denied.status()).toBe(404);
  } finally { await other.close(); }
  await page.getByRole("textbox", { name: "Subject" }).fill("Edited synthetic subject");
  await page.getByRole("textbox", { name: "Message" }).fill("Hi Akash, I am familiar with TypeScript and PostgreSQL. Could I learn whether relevant internship opportunities exist at Cashfree Payments? Thank you.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await slow(page.getByRole("status")).toContainText("Changes saved");
  await page.reload();
  await slow(page.getByRole("textbox", { name: "Subject" })).toHaveValue("Edited synthetic subject");
  await page.getByRole("button", { name: "Preview a new draft" }).click();
  await slow(page.getByRole("region", { name: "New draft preview" })).toContainText(/template fallback|groq|gemini/);
  await slow(page.getByRole("textbox", { name: "Subject" })).toHaveValue("Edited synthetic subject");
  await page.getByRole("button", { name: "Keep saved draft" }).click();
  await slow(page.getByRole("region", { name: "New draft preview" })).toHaveCount(0);
  await page.getByRole("button", { name: "Preview a new draft" }).click();
  await slow(page.getByRole("region", { name: "New draft preview" })).toBeVisible();
  await page.getByRole("button", { name: "Replace saved draft" }).click();
  await slow(page.getByRole("textbox", { name: "Subject" })).not.toHaveValue("Edited synthetic subject");
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

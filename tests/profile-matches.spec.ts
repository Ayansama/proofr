import { expect, test } from "@playwright/test";
const slowExpect = expect.configure({ timeout: 20000 });

test.setTimeout(90000);

test("PDF, manual review, ranking and profile changes", async ({ page }) => {
  await page.goto("/profile");
  await slowExpect(page.getByRole("heading", { name: "Your profile" })).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles("test-data/synthetic-resume.pdf");
  await page.getByRole("button", { name: "Suggest facts" }).click();
  await slowExpect(page.getByRole("textbox", { name: "Profile text" })).toHaveValue(/Test University/);
  await slowExpect(page.getByRole("status")).toContainText(/manual review|Review every field/);
  await page.getByRole("textbox", { name: "Schools" }).fill("Test University");
  await page.getByRole("textbox", { name: "Skills" }).fill("React");
  await page.getByRole("textbox", { name: "Sectors and interests" }).fill("Payments");
  await page.getByRole("textbox", { name: "Target roles" }).fill("engineering");
  await page.getByRole("textbox", { name: "Preferred city" }).fill("Bengaluru");
  await page.getByRole("button", { name: "Save confirmed profile" }).click();
  await slowExpect(page.getByRole("status")).toContainText("Profile saved");
  await slowExpect(page.getByRole("textbox", { name: "Profile text" })).toHaveValue("");
  await page.getByRole("link", { name: "See founder matches" }).click();
  await slowExpect(page.getByRole("heading", { name: "Ranked founders" })).toBeVisible();
  await slowExpect(page.locator(".match-row").first()).toContainText("65/100");
  await slowExpect(page.locator(".match-detail")).toContainText("Preferred city: Bengaluru");
  await expect(page.getByRole("link", { name: "Founder source" })).toHaveAttribute("href", /^https:\/\//);
  await page.getByRole("button", { name: "Table", exact: true }).click();
  await expect(page.getByRole("table", { name: "Founders ranked by profile evidence" })).toBeVisible();
  await page.getByRole("button", { name: "Dossier", exact: true }).click();
  await page.getByRole("searchbox", { name: "Search founders" }).fill("Cashfree");
  await expect(page.locator(".match-row")).toHaveCount(1);
  await page.getByRole("searchbox", { name: "Search founders" }).fill("");
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await page.getByRole("textbox", { name: "Preferred city" }).fill("Mumbai");
  await page.getByRole("button", { name: "Save confirmed profile" }).click();
  await slowExpect(page.getByRole("status")).toContainText("Profile saved");
  await page.getByRole("link", { name: "See founder matches" }).click();
  await slowExpect(page.locator(".match-row").first()).toContainText("55/100");
  await page.reload();
  await slowExpect(page.locator(".match-row").first()).toContainText("55/100");
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("unconfirmed visitors do not see another session's matches", async ({ browser }) => {
  const first = await browser.newContext();
  const second = await browser.newContext();
  try {
    const a = await first.newPage();
    await a.goto("/profile");
    await a.getByRole("textbox", { name: "Skills" }).fill("React");
    await a.getByRole("button", { name: "Save confirmed profile" }).click();
    await slowExpect(a.getByRole("status")).toContainText("Profile saved");
    const b = await second.newPage();
    await b.goto("/matches");
    await slowExpect(b.getByText("Save a confirmed profile to see matches.")).toBeVisible();
  } finally {
    await first.close();
    await second.close();
  }
});

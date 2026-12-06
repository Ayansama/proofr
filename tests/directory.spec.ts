import { test, expect } from "@playwright/test";
test.setTimeout(90000);

test("search, filter, detail and evidence links", async ({ page }) => {
  await page.goto("/discover");
  await expect(page.getByText("50 companies found")).toBeVisible({ timeout: 20000 });
  await page.getByRole("searchbox", { name: "Search company or founder" }).fill("Geetha Manjunath");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByText("1 company found")).toBeVisible({ timeout: 20000 });
  await page.getByRole("link", { name: /NIRAMAI Health Analytix/i }).click();
  await expect(page.getByRole("heading", { name: "Geetha Manjunath" })).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole("link", { name: "Open founder source" })).toHaveAttribute("href", /^https:\/\//);
  await expect(page.getByText("Published address; mailbox unverified")).toBeVisible();
  await page.screenshot({ path: "test-results/founder-detail.png", fullPage: true });
});

test("combined filters, empty results and mobile layout", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/discover");
  await expect(page.getByText("50 companies found")).toBeVisible({ timeout: 20000 });
  await page.getByLabel("Sector").selectOption("Healthtech");
  await page.getByLabel("City").selectOption("Bengaluru");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByText(/compan(?:y|ies) found/)).toBeVisible({ timeout: 20000 });
  await page.getByRole("searchbox", { name: "Search company or founder" }).fill("does-not-exist");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByRole("heading", { name: "No matching companies" })).toBeVisible({ timeout: 20000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.screenshot({ path: "test-results/directory-mobile.png", fullPage: true });
});

test("corrected founder and missing fields are honest", async ({ page }) => {
  await page.goto("/discover/whatfix");
  await expect(page.getByRole("heading", { name: "Vara Kumar" })).toBeVisible({ timeout: 20000 });
  await page.goto("/discover/greyorange");
  await expect(page.getByText("Location not listed")).toBeVisible();
  await page.goto("/discover/rapido");
  await expect(page.getByText("Background beyond the founder role has not been verified for this record.")).toBeVisible({ timeout: 20000 });
});

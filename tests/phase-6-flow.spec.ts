import { expect, test } from "@playwright/test";

test.setTimeout(120000);

test("confirmed profile to ranked evidence, edited draft, self-test review, and manual tracker", async ({ page }) => {
  await page.goto("/profile");
  await page.getByRole("textbox", { name: "Skills" }).fill("TypeScript");
  await page.getByRole("textbox", { name: "Sectors and interests" }).fill("Payments");
  await page.getByRole("textbox", { name: "Preferred city" }).fill("Bengaluru");
  await page.getByRole("button", { name: "Save confirmed profile" }).click();
  await expect(page.locator(".profile-status")).toContainText("Profile saved", { timeout: 25000 });
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Workspace progress" })).toContainText("Confirmed", { timeout: 25000 });
  await page.getByRole("link", { name: "View ranked founders" }).click();
  await expect(page.getByRole("heading", { name: "Ranked founders" })).toBeVisible({ timeout: 25000 });
  await page.getByRole("searchbox", { name: "Search founders" }).fill("Cashfree");
  await page.getByRole("button", { name: "Akash Sinha Cashfree Payments" }).click();
  await expect(page.locator(".match-detail")).toContainText("Cashfree Payments");
  await page.screenshot({ path: "test-results/matches-dossier-desktop.png", fullPage: true });
  await expect(page.getByRole("link", { name: "Company source" })).toHaveAttribute("href", /^https:\/\//);
  await page.getByRole("link", { name: "Prepare a draft" }).click();
  await page.getByRole("button", { name: "Prepare draft for selected founder" }).click();
  await expect(page.getByRole("textbox", { name: "Subject" })).toBeVisible({ timeout: 30000 });
  await page.getByRole("textbox", { name: "Subject" }).fill("Phase 6 reviewed subject");
  await page.getByRole("textbox", { name: "Message" }).fill("Hi Akash, I am familiar with TypeScript and interested in Cashfree Payments. Could I learn whether a relevant internship opportunity exists? Thank you.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator(".drafts-message")).toContainText("Changes saved", { timeout: 25000 });
  await page.screenshot({ path: "test-results/draft-editor-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Review test send" }).click();
  await expect(page.getByRole("dialog", { name: "Confirm test send" })).toContainText("Phase 6 reviewed subject");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: "test-results/draft-editor-mobile.png", fullPage: true });
  await page.goto("/outreach");
  await expect(page.getByRole("heading", { name: "Akash Sinha" })).toBeVisible({ timeout: 25000 });
  await page.getByLabel("Actual founder contact status").selectOption("follow_up");
  await page.getByRole("textbox", { name: "Private outreach notes" }).fill("Manual follow-up only; no founder email sent.");
  await page.getByRole("button", { name: "Save tracking" }).click();
  await expect(page.getByRole("status")).toContainText("Saved tracking", { timeout: 25000 });
  await page.reload();
  await expect(page.getByRole("region", { name: "Follow up" })).toContainText("Akash Sinha", { timeout: 25000 });
  await expect(page.getByRole("textbox", { name: "Private outreach notes" })).toHaveValue("Manual follow-up only; no founder email sent.");
});

test("dashboard reports API failure instead of showing false empty counts", async ({ page }) => {
  await page.route("**/api/drafts", (route) => route.fulfill({ status: 503, json: { error: "Unavailable" } }));
  await page.goto("/");
  await expect(page.locator(".dashboard-alert")).toContainText("Workspace data is unavailable", { timeout: 25000 });
  await expect(page.getByRole("region", { name: "Workspace progress" })).toHaveCount(0);
});

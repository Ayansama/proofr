import { expect, test } from "@playwright/test";

test.setTimeout(120000);
test("test send confirmation, tampering, isolation, tracking, and mobile", async ({ page, browser }) => {
  await page.goto("/profile");
  await expect(page.getByRole("textbox", { name: "Skills" })).toBeVisible();
  await page.getByRole("textbox", { name: "Skills" }).fill("TypeScript");
  await page.getByRole("textbox", { name: "Target roles" }).fill("Software intern");
  await page.getByRole("button", { name: "Save confirmed profile" }).click();
  await expect(page.locator(".profile-status")).toContainText("Profile saved", { timeout: 25000 });
  await page.goto("/drafts?founder=cashfree-payments");
  await page.getByRole("button", { name: "Prepare draft for selected founder" }).click();
  await expect(page.getByRole("textbox", { name: "Subject" })).toBeVisible({ timeout: 30000 });
  const draft = (await (await page.request.get("/api/drafts")).json()).drafts[0];
  const foreign = await browser.newContext();
  try {
    await foreign.request.get("/api/session");
    expect((await foreign.request.get(`/api/drafts/${draft.id}`)).status()).toBe(404);
    expect((await foreign.request.post("/api/test-send", { data: { draftId: draft.id, subject: draft.subject, body: draft.body, updatedAt: draft.updatedAt } })).status()).toBe(404);
  } finally { await foreign.close(); }
  expect((await page.request.post("/api/test-send", { data: { draftId: draft.id, subject: draft.subject, body: draft.body, updatedAt: draft.updatedAt, recipient: "founder@example.com" } })).status()).toBe(400);
  await page.getByRole("textbox", { name: "Subject" }).fill("Edited exact subject");
  await page.getByRole("textbox", { name: "Message" }).fill("Edited exact body for this self addressed test message.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator(".drafts-message")).toContainText("Changes saved", { timeout: 25000 });
  await page.getByRole("button", { name: "Review test send" }).click();
  const dialog = page.getByRole("dialog", { name: "Confirm test send" });
  await expect(dialog).toContainText("Edited exact subject");
  await expect(dialog).toContainText("Edited exact body for this self addressed test message.");
  await expect(dialog).toContainText("does not contact");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.goto("/outreach");
  await expect(page.getByRole("heading", { name: "Akash Sinha" })).toBeVisible({ timeout: 25000 });
  await page.getByRole("textbox", { name: "Private outreach notes" }).fill("Follow up manually after reviewing fit.");
  await page.getByLabel("Actual founder contact status").selectOption("follow_up");
  await page.getByRole("button", { name: "Save tracking" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved tracking" })).toBeVisible({ timeout: 25000 });
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Private outreach notes" })).toHaveValue("Follow up manually after reviewing fit.", { timeout: 25000 });
  await expect(page.getByLabel("Actual founder contact status")).toHaveValue("follow_up");
  await expect(page.getByRole("region", { name: "Follow up" })).toContainText("Akash Sinha");
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: "test-results/outreach-board-mobile.png", fullPage: true });
  await page.route("**/api/test-send", (route) => route.fulfill({ json: { recipient: "self@example.com", configured: true, attemptedDraftIds: [draft.id] } }));
  await page.goto("/drafts");
  await expect(page.getByRole("button", { name: "Review test send" })).toBeDisabled({ timeout: 25000 });
  await expect(page.getByText("This draft already has a test attempt.", { exact: false })).toBeVisible();
});

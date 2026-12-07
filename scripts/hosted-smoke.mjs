// Run only against an explicitly selected hosted demo. Uses fictional data and
// resets its session in finally. It never submits the test-send confirmation.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.HOSTED_BASE_URL;
if (process.env.RUN_HOSTED_SMOKE !== "1" || !baseURL) {
  throw new Error("Set RUN_HOSTED_SMOKE=1 and HOSTED_BASE_URL explicitly");
}

const browser = await chromium.launch();
const context = await browser.newContext({ baseURL });
const page = await context.newPage();
page.setDefaultTimeout(30000);
let testReviewReady = false;
let outreachPatchStatus;
page.on("response", (response) => {
  if (response.url().endsWith("/api/outreach") && response.request().method() === "PATCH") outreachPatchStatus = response.status();
});

try {
  const health = await context.request.get("/api/health");
  if (health.status() !== 200) throw new Error(`Health returned ${health.status()}`);
  const directory = await context.request.get("/api/companies");
  if (directory.status() !== 200 || (await directory.json()).total !== 50) {
    throw new Error("Expected 50 production directory records");
  }
  console.log("Health and 50 directory records: passed");

  await page.goto("/profile");
  await page.getByRole("textbox", { name: "Skills" }).fill("TypeScript");
  await page.getByRole("textbox", { name: "Sectors and interests" }).fill("Payments");
  await page.getByRole("textbox", { name: "Preferred city" }).fill("Bengaluru");
  await page.getByRole("button", { name: "Save confirmed profile" }).click();
  await page.locator(".profile-status").getByText("Profile saved").waitFor();
  if (process.env.HOSTED_SCREENSHOTS === "1") {
    await mkdir("test-results", { recursive: true });
    await page.goto("/");
    await page.getByRole("region", { name: "Workspace progress" }).getByText("Confirmed").waitFor();
    await page.screenshot({ path: "test-results/hosted-dashboard-desktop.png", fullPage: true });
  }

  await page.goto("/matches");
  await page.getByRole("heading", { name: "Ranked founders" }).waitFor();
  await page.getByRole("searchbox", { name: "Search founders" }).fill("Cashfree");
  await page.getByRole("button", { name: "Akash Sinha Cashfree Payments" }).click();
  await page.getByRole("link", { name: "Company source" }).waitFor();
  if (process.env.HOSTED_SCREENSHOTS === "1") await page.screenshot({ path: "test-results/hosted-matches-desktop.png", fullPage: true });
  await page.getByRole("link", { name: "Prepare a draft" }).click();
  try {
    await page.getByRole("button", { name: "Prepare draft for selected founder" }).waitFor();
  } catch (error) {
    const draftApi = await context.request.get("/api/drafts");
    console.error("Draft page diagnostic", { url: page.url(), apiStatus: draftApi.status(), pageText: (await page.locator("main:visible").first().innerText()).slice(0, 700) });
    throw error;
  }
  await page.getByRole("button", { name: "Prepare draft for selected founder" }).click();
  await page.getByRole("textbox", { name: "Subject" }).waitFor();
  await page.getByRole("textbox", { name: "Subject" }).fill("Synthetic hosted smoke subject");
  await page.getByRole("textbox", { name: "Message" }).fill("Hi Akash, I use TypeScript and am interested in payments software. Could I ask about internship opportunities? Thank you.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.locator(".drafts-message").getByText("Changes saved").waitFor();
  const reviewButton = page.getByRole("button", { name: "Review test send" });
  testReviewReady = await reviewButton.isEnabled();
  if (testReviewReady) {
    await reviewButton.click();
    await page.getByRole("dialog", { name: "Confirm test send" }).waitFor();
    await page.getByRole("button", { name: "Cancel" }).click();
  } else {
    console.error("Test-send review is unavailable; check Railway Resend and recipient variables");
  }
  console.log(`Test-send review: ${testReviewReady ? "available and canceled" : "unavailable"}`);

  await page.goto("/outreach");
  await page.getByRole("heading", { name: "Akash Sinha" }).waitFor();
  await page.getByLabel("Actual founder contact status").selectOption("follow_up");
  await page.getByRole("textbox", { name: "Private outreach notes" }).fill("Synthetic hosted smoke; no founder contacted.");
  await page.getByRole("button", { name: "Save tracking" }).click();
  const trackingResult = page.locator('.outreach-list [role="status"], .outreach-list [role="alert"]').filter({ hasText: /tracking/i }).first();
  await trackingResult.waitFor();
  const trackingText = await trackingResult.innerText();
  console.log(`Tracking PATCH ${outreachPatchStatus}: ${trackingText}`);
  if (!trackingText.startsWith("Saved tracking")) throw new Error(`Tracking save failed: ${trackingText}`);
  await page.reload();
  await page.getByRole("region", { name: "Follow up" }).getByText("Akash Sinha").waitFor();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  await page.getByRole("region", { name: "Follow up" }).getByText("Akash Sinha").waitFor();
  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  if (pageWidth > 320) throw new Error(`Mobile page overflow: ${pageWidth}px`);
  await page.keyboard.press("Tab");
  const focusTag = await page.evaluate(() => document.activeElement?.tagName);
  if (!focusTag || focusTag === "BODY") throw new Error("Keyboard focus did not enter the page");
  if (process.env.HOSTED_SCREENSHOTS === "1") await page.screenshot({ path: "test-results/hosted-outreach-mobile.png", fullPage: true });
  console.log(`Profile → match → source → draft → edit → tracker: passed; test-send review: ${testReviewReady ? "passed" : "pending"}`);
  console.log(`Mobile width and keyboard focus: passed (${pageWidth}px, ${focusTag})`);

  const second = await browser.newContext({ baseURL });
  try {
    const otherPage = await second.newPage();
    await otherPage.goto("/drafts");
    await otherPage.getByText("No drafts yet.", { exact: false }).waitFor();
    console.log("Fresh-session isolation: passed");
  } finally {
    await second.request.delete("/api/session");
    await second.close();
  }
} finally {
  const reset = await context.request.delete("/api/session");
  console.log(`Synthetic session reset: ${reset.status()}`);
  await context.close();
  await browser.close();
}
if (!testReviewReady) process.exitCode = 1;

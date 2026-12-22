import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const baseURL = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";
const engine = process.env.BROWSER || "chromium";
const browserType = { chromium, firefox, webkit }[engine];
assert(browserType, "BROWSER must be chromium, firefox or webkit");
const browser = await browserType.launch({
  ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}),
});
const widths = [240, 280, 320, 360, 375, 390, 412, 540, 600, 700, 720, 721, 760, 761, 768, 820, 880, 960, 961, 1024, 1100, 1101, 1280, 1440, 1920, 2560, 3840];

async function checkOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  assert(dimensions.page <= dimensions.viewport + 1, `${label} overflows: ${JSON.stringify(dimensions)}`);
}

try {
  const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/visit", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ count: 1234567 }),
  }));
  await page.goto(baseURL);
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".nav__flight-value").waitFor({ state: "attached" });
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await checkOverflow(page, `${width}px`);
    if (width <= 1100) {
      const button = page.getByRole("button", { name: "Open menu" });
      await button.click();
      await page.locator("#nav-panel").waitFor({ state: "visible" });
      await checkOverflow(page, `${width}px with menu open`);
      await page.keyboard.press("Escape");
      await page.locator("#nav-panel").waitFor({ state: "hidden" });
      assert(await button.evaluate(el => el === document.activeElement), "Escape should restore menu focus");
    }
  }
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1024, 600]]) {
    await page.setViewportSize({ width, height });
    await checkOverflow(page, `${width}x${height}`);
    const button = page.getByRole("button", { name: "Open menu" });
    await button.click();
    await page.getByRole("link", { name: "Publications", exact: true }).click();
    await page.locator("#nav-panel").waitFor({ state: "hidden" });
    assert.equal(new URL(page.url()).hash, "#publications");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".pass__photo img").evaluate(image => image.decode());
  const tabs = page.getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("End");
  assert.equal(await tabs.last().getAttribute("aria-selected"), "true");
  await page.keyboard.press("ArrowRight");
  assert.equal(await tabs.first().getAttribute("aria-selected"), "true");
  assert.equal(await page.getByRole("tabpanel").count(), 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.locator(".board__dot").first().evaluate(el => getComputedStyle(el).animationName), "none");
  const resume = await page.locator("a[download]").first().getAttribute("href");
  const response = await page.request.get(new URL(resume, baseURL).href);
  assert(response.ok(), "Resume must be downloadable");
  assert.equal(response.headers()["content-type"].split(";")[0], "application/pdf");
  assert.deepEqual(errors, [], "No uncaught client errors");
  console.log(`PASS: ${engine}, ${widths.length} widths, four device orientations/sizes, menu, tabs, reduced motion, portrait and resume.`);
} finally {
  await browser.close();
}

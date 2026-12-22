import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const baseURL = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";
const engine = process.env.BROWSER || "chromium";
const browserType = { chromium, firefox, webkit }[engine];
assert(browserType, "BROWSER must be chromium, firefox or webkit");
const browser = await browserType.launch({
  ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}),
});
const widths = [240, 280, 320, 360, 375, 390, 412, 540, 600, 700, 720, 721, 760, 761, 768, 820, 880, 960, 961, 1024, 1100, 1101, 1279, 1280, 1281, 1440, 1920, 2560, 3840];

async function checkOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  assert(dimensions.page <= dimensions.viewport + 1, `${label} overflows: ${JSON.stringify(dimensions)}`);
}

// Check actual rendered distances, not merely page scrollWidth. This catches
// old browsers that implement grid gap but silently ignore gap on Flexbox.
async function checkSpacing(page, label) {
  const problems = await page.evaluate(() => {
    const checks = [
      [".nav__mark", 8],
      [".nav__links", 11],
      [".nav__utility", 9],
      [".pass__quick-proof", 6],
      [".pass__shortcuts", 8],
      [".skills__grid", 10],
      [".skills__tags", 6],
      [".pubs", 12],
      [".pub__header", 6],
      [".project-detail__header", 12],
      [".projects-rail", 8],
      [".flightlog__head", 6],
      [".rank", 1],
      [".mobile-cta", 8],
      [".stub-grid", 14],
    ];
    if (innerWidth <= 960) {
      checks.push([".board__list", 12], [".board__header", 12], [".board__meta", 4], [".board__row", 6]);
    }
    const issues = [];
    for (const [selector, minimum] of checks) {
      for (const element of document.querySelectorAll(selector)) {
        const children = [...element.children]
          .map(child => child.getBoundingClientRect())
          .filter(rect => rect.width > 0 && rect.height > 0);
        for (let i = 0; i < children.length; i++) {
          for (let j = i + 1; j < children.length; j++) {
            const a = children[i], b = children[j];
            const horizontal = Math.max(b.left - a.right, a.left - b.right);
            const vertical = Math.max(b.top - a.bottom, a.top - b.bottom);
            if (Math.max(horizontal, vertical) < minimum - 0.75) {
              issues.push({ selector, horizontal, vertical, minimum });
            }
          }
        }
      }
    }
    return issues;
  });
  assert.deepEqual(problems, [], `${label}: elements collide or have insufficient spacing`);
}

async function disableFlexGap(page) {
  // Simulate lack of Flexbox gap support without altering CSS Grid.
  await page.evaluate(() => {
    for (const element of document.querySelectorAll("*")) {
      if (element.dataset.gapSimulation === "true") {
        element.style.removeProperty("gap");
        delete element.dataset.gapSimulation;
      }
      if (["flex", "inline-flex"].includes(getComputedStyle(element).display)) {
        element.style.setProperty("gap", "0px", "important");
        element.dataset.gapSimulation = "true";
      }
    }
  });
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
  assert.equal(await page.locator(".nav a[href='/blog'], .nav a[href='/playlist']").count(), 0, "Personal links must stay out of navigation");
  const shortcuts = page.locator(".pass__shortcuts a");
  assert.equal(await shortcuts.count(), 2);
  assert.equal(await shortcuts.nth(0).getAttribute("href"), "/blog");
  assert.equal(await shortcuts.nth(1).getAttribute("href"), "/playlist");
  const barcode = page.getByRole("link", { name: "Instagram (opens in a new tab)", exact: true });
  const instagram = "https://www.instagram.com/ariyan_t_survivor/";
  assert.equal(await barcode.getAttribute("href"), instagram);
  assert.equal(await barcode.getAttribute("target"), "_blank");
  assert.equal(await barcode.getAttribute("title"), "Instagram");
  const qrImage = barcode.locator("img");
  await qrImage.evaluate(img => img.decode());
  assert.equal(await qrImage.getAttribute("src"), "/images/instagram-qr.svg");
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => {
      for (const element of document.querySelectorAll("[data-gap-simulation]")) {
        element.style.removeProperty("gap");
        delete element.dataset.gapSimulation;
      }
    });
    await checkOverflow(page, `${width}px`);
    for (const shortcut of await shortcuts.all()) {
      assert(await shortcut.isVisible(), `Personal shortcut missing at ${width}px`);
      const box = await shortcut.boundingBox();
      assert(box.width >= 44 && box.height >= 44, "Personal shortcut must be tap-sized");
    }
    assert(await barcode.isVisible(), `Instagram barcode missing at ${width}px`);
    const barcodeBox = await barcode.boundingBox();
    assert(barcodeBox.width >= 44 && barcodeBox.height >= 44, "Instagram barcode must be tap-sized");
    const qrBox = await qrImage.boundingBox();
    assert(qrBox.width >= 120 && qrBox.height >= 120, "Instagram QR must be large enough to scan");
    assert(Math.abs(qrBox.width - qrBox.height) <= 1, "QR image must be square");
    await checkSpacing(page, `${width}px modern spacing`);
    await disableFlexGap(page);
    await checkOverflow(page, `${width}px without Flexbox gap`);
    await checkSpacing(page, `${width}px without Flexbox gap`);
    if (width <= 1100) {
      assert(!(await page.locator(".nav__links").isVisible()), "Mobile links must be collapsed");
      const button = page.getByRole("button", { name: "Open menu" });
      await button.click();
      await page.locator("#nav-panel").waitFor({ state: "visible" });
      await checkOverflow(page, `${width}px with menu open`);
      await page.keyboard.press("Escape");
      await page.locator("#nav-panel").waitFor({ state: "hidden" });
      assert(await button.evaluate(el => el === document.activeElement), "Escape should restore menu focus");
    } else {
      assert(await page.locator(".nav__links").isVisible(), `Original desktop navigation missing at ${width}px`);
      assert(await page.locator(".nav__utility").isVisible(), "Visit counter and contact button must be visible");
      assert(!(await page.locator(".nav__burger").isVisible()), "Desktop navigation should not show the mobile menu");
      assert.deepEqual(await page.locator(".nav__links a").allTextContents(), ["Experience", "Skills", "Education", "Projects", "Publications"]);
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
  await page.context().route(instagram, route => route.fulfill({ status: 200, contentType: "text/html", body: "Instagram destination test" }));
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await barcode.scrollIntoViewIfNeeded();
    const [popup] = await Promise.all([page.waitForEvent("popup"), barcode.click()]);
    await popup.waitForLoadState();
    assert.equal(popup.url(), instagram);
    await popup.close();
  }
  await page.context().unroute(instagram);
  await page.setViewportSize({ width: 1280, height: 900 });
  await shortcuts.nth(0).hover();
  assert(await shortcuts.nth(0).locator(".pass__shortcut-tooltip").isVisible(), "Blog hover tooltip");
  await shortcuts.nth(0).focus();
  await page.keyboard.press("Escape");
  assert(!(await shortcuts.nth(0).locator(".pass__shortcut-tooltip").isVisible()), "Escape dismisses tooltip");
  await shortcuts.nth(1).focus();
  assert(await shortcuts.nth(1).locator(".pass__shortcut-tooltip").isVisible(), "Playlist keyboard tooltip");
  await page.setViewportSize({ width: 390, height: 844 });
  await shortcuts.nth(0).click();
  await page.waitForURL("**/blog");
  assert.equal(await page.locator(".nav a[href='/blog'], .nav a[href='/playlist']").count(),0);
  await page.goto(baseURL);
  await page.locator(".pass__shortcuts a[href='/playlist']").click();
  await page.waitForURL("**/playlist");
  assert.equal(await page.locator(".nav a[href='/blog'], .nav a[href='/playlist']").count(),0);
  await page.goto(baseURL);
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
  console.log(`PASS: ${engine}, ${widths.length} widths, modern and simulated legacy Flexbox spacing, four device orientations/sizes, menu, tabs, reduced motion, portrait and resume.`);
} finally {
  await browser.close();
}

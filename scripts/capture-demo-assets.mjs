#!/usr/bin/env node

import { mkdir, rename } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium, devices } from "playwright";

const args = parseArgs(process.argv.slice(2));
const baseUrl = normalizeBaseUrl(args["base-url"] ?? "http://localhost:3000");
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const outputRoot = resolve(args.out ?? `.tmp/demo-assets/${timestamp}`);
const shouldRecordVideo = Boolean(args.video);

const screenshotPlan = [
  { name: "01-console", path: "/" },
  { name: "02-calendar-month", path: "/calendar?scope=month" },
  { name: "03-calendar-week", path: "/calendar?scope=week" },
  { name: "04-settings-workspace", path: "/settings?section=workspace" },
  { name: "05-settings-sources", path: "/settings?section=sources" },
  { name: "06-settings-help", path: "/settings?section=help" },
  { name: "07-settings-about", path: "/settings?section=about" }
];

await mkdir(`${outputRoot}/screenshots/desktop`, { recursive: true });
await mkdir(`${outputRoot}/screenshots/mobile`, { recursive: true });

if (shouldRecordVideo) {
  await mkdir(`${outputRoot}/videos`, { recursive: true });
}

const browser = await chromium.launch();

try {
  await captureScreenshots(browser, {
    directory: `${outputRoot}/screenshots/desktop`,
    nameSuffix: "desktop",
    viewport: { height: 1100, width: 1440 }
  });

  await captureScreenshots(browser, {
    directory: `${outputRoot}/screenshots/mobile`,
    nameSuffix: "mobile",
    viewport: devices["iPhone 15"].viewport
  });

  if (shouldRecordVideo) {
    await recordTourVideo(browser);
  }
} finally {
  await browser.close();
}

console.log(`Demo assets captured in ${outputRoot}`);

async function captureScreenshots(browserInstance, options) {
  const context = await browserInstance.newContext({
    colorScheme: "light",
    viewport: options.viewport
  });
  const page = await context.newPage();

  try {
    for (const target of screenshotPlan) {
      await goto(page, target.path);
      await page.screenshot({
        fullPage: true,
        path: `${options.directory}/${target.name}-${options.nameSuffix}.png`
      });
    }

    await goto(page, "/");
    await captureSearchOverlay(page, options);
    await captureLeadPreview(page, options);
    await captureIntakeDrawer(page, options);
  } finally {
    await context.close();
  }
}

async function recordTourVideo(browserInstance) {
  const context = await browserInstance.newContext({
    colorScheme: "light",
    recordVideo: {
      dir: `${outputRoot}/videos`,
      size: { height: 900, width: 1440 }
    },
    viewport: { height: 900, width: 1440 }
  });
  const page = await context.newPage();
  const video = page.video();

  try {
    await goto(page, "/");
    await page.waitForTimeout(600);
    await captureSearchOverlay(page, null);
    await closeSearchIfOpen(page);
    await captureLeadPreview(page, null);
    await page.waitForTimeout(600);
    await goto(page, "/calendar?scope=month");
    await page.waitForTimeout(600);
    await goto(page, "/settings?section=workspace");
    await page.waitForTimeout(600);
    await goto(page, "/settings?section=about");
    await page.waitForTimeout(600);
  } finally {
    await context.close();
  }

  if (video) {
    const videoPath = await video.path();
    await rename(videoPath, `${outputRoot}/videos/demo-tour-desktop.webm`);
  }
}

async function captureSearchOverlay(page, options) {
  const searchButton = page.getByRole("button", { name: /search leads/i });

  if (!(await searchButton.count())) {
    return;
  }

  await searchButton.first().click();
  const searchInput = page.getByRole("combobox", { name: /search leads/i });
  await searchInput.fill("Test");
  await page.waitForTimeout(250);

  if (options) {
    await page.screenshot({
      fullPage: true,
      path: `${options.directory}/08-search-overlay-${options.nameSuffix}.png`
    });
  }
}

async function captureLeadPreview(page, options) {
  await goto(page, "/");
  const firstLead = page.locator(".ops-lead-link").first();

  if (!(await firstLead.count())) {
    return;
  }

  await firstLead.click();
  await page.getByText(/lead preview/i).waitFor({ timeout: 10000 });
  await page.waitForTimeout(250);

  if (options) {
    await page.screenshot({
      fullPage: true,
      path: `${options.directory}/09-lead-preview-${options.nameSuffix}.png`
    });
  }
}

async function captureIntakeDrawer(page, options) {
  await goto(page, "/");
  const intakeButton = page.getByRole("button", { name: /new intake/i });

  if (!(await intakeButton.count())) {
    return;
  }

  await intakeButton.first().click();
  await page.waitForTimeout(300);

  if (options) {
    await page.screenshot({
      fullPage: true,
      path: `${options.directory}/10-new-intake-${options.nameSuffix}.png`
    });
  }
}

async function closeSearchIfOpen(page) {
  const closeButton = page.getByRole("button", { name: /close search/i });

  if (await closeButton.count()) {
    await closeButton.first().click();
  }
}

async function goto(page, path) {
  await page.goto(`${baseUrl}${path}`, {
    waitUntil: "domcontentloaded"
  });
  await page.locator("#ops-app-shell, body").first().waitFor({
    timeout: 15000
  });
  await page.waitForLoadState("networkidle", { timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(250);
}

function normalizeBaseUrl(value) {
  return value.replace(/\/+$/, "");
}

function parseArgs(values) {
  const parsed = {};

  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];

    if (!value.startsWith("--")) {
      continue;
    }

    const [rawKey, inlineValue] = value.slice(2).split("=");
    parsed[rawKey] = inlineValue ?? values[index + 1] ?? true;

    if (
      inlineValue === undefined &&
      values[index + 1]?.startsWith("--") === false
    ) {
      index += 1;
    }
  }

  return parsed;
}

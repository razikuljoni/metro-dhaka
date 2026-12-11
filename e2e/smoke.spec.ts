import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function isMobileViewport(page: import("@playwright/test").Page) {
  return (page.viewportSize()?.width ?? 1280) <= 480;
}

async function waitForLoader(page: import("@playwright/test").Page) {
  // The intro loader unmounts after its timeline (~2s); wait for it to detach.
  await page.waitForSelector(".loader-word", { state: "detached", timeout: 10000 }).catch(() => {});
}

test.describe("Metro Dhaka", () => {
  test("home loads with the hero headline", async ({ page }) => {
    await page.goto("/");
    await waitForLoader(page);
    await expect(page.getByRole("heading", { name: "Where are you going?" })).toBeVisible();
    await expect(page.getByText("MRT LINE 6 · DHAKA · 16 STATIONS · 20.1 KM")).toBeVisible();
  });

  test("plan a trip end-to-end: Mirpur 10 → Motijheel is ৳70, 10 stops, ~25 min", async ({ page }) => {
    await page.goto("/");
    await waitForLoader(page);
    await page.locator('select').first().selectOption("mirpur-10");
    await page.locator('select').nth(1).selectOption("motijheel");
    await expect(page.getByTestId("trip-result")).toBeVisible();
    await expect(page.getByTestId("fare-value")).toHaveText("70", { timeout: 5000 });
    await expect(page.getByTestId("stops-value")).toHaveText("10", { timeout: 5000 });
    await expect(page.getByTestId("minutes-value")).toHaveText("25", { timeout: 5000 });
    await expect(page.getByText("toward Motijheel", { exact: true })).toBeVisible();
  });

  test("flagged pair shows the chart discrepancy", async ({ page }) => {
    await page.goto("/");
    await waitForLoader(page);
    await page.locator('select').first().selectOption("mirpur-11");
    await page.locator('select').nth(1).selectOption("shahbag");
    await expect(page.getByTestId("fare-value")).toHaveText("60", { timeout: 5000 });
    await expect(page.getByText(/Chart discrepancy/)).toBeVisible();
  });

  test("ride the journey on mobile: Next stop advances the station card", async ({ page }) => {
    test.skip(!(await isMobileViewport(page)), "tap-to-ride is the mobile path");
    await page.goto("/");
    await waitForLoader(page);
    await page.locator("#ride").scrollIntoViewIfNeeded();
    await expect(page.getByText("STOP 01 / 16")).toBeVisible();
    await page.getByRole("button", { name: "Next stop" }).click();
    await expect(page.getByText("STOP 02 / 16")).toBeVisible();
    await expect(page.locator("#ride").locator("p.text-3xl", { hasText: "Uttara Center" })).toBeVisible();
  });

  test("ride section renders on desktop with the full line", async ({ page }) => {
    test.skip(await isMobileViewport(page), "desktop path");
    await page.goto("/");
    await waitForLoader(page);
    await page.locator("#ride").scrollIntoViewIfNeeded();
    await expect(page.getByRole("heading", { name: /Uttara North → Motijheel, one scroll/ })).toBeVisible();
    await expect(page.getByText("STOP 01 / 16")).toBeVisible();
  });

  test("fare matrix: highlight a station and toggle card fares", async ({ page }) => {
    await page.goto("/");
    await waitForLoader(page);
    await page.locator("#fares").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Mirpur 10", exact: true }).first().click();
    await expect(page.getByRole("button", { name: "Mirpur 10", exact: true }).first()).toHaveAttribute("aria-pressed", "true");
    // Card fares: Mirpur 10 → Motijheel is ৳70 single, ৳63 with a card.
    await page.getByRole("switch", { name: /card fares/ }).click();
    await expect(page.locator("#fares").getByText("63", { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/One pair disagrees with itself/)).toBeVisible();
  });

  test("station page: Mirpur 10 guide", async ({ page }) => {
    await page.goto("/station/mirpur-10");
    await expect(page.getByRole("heading", { name: "Mirpur 10", exact: true })).toBeVisible();
    await expect(page.getByText("Shah Ali Plaza")).toBeVisible();
    await expect(page.getByText("First & last trains")).toBeVisible();
    await expect(page.getByRole("link", { name: "Motijheel" }).first()).toBeVisible();
    await expect(page.locator("table").getByText("৳60", { exact: true }).first()).toBeVisible();
  });

  test("method page lists sources and the discrepancy", async ({ page }) => {
    await page.goto("/method");
    await expect(page.getByRole("heading", { name: "Show your work." })).toBeVisible();
    await expect(page.getByText("DTCA fare notice")).toBeVisible();
    await expect(page.getByText(/Mirpur 11 and Shahbag are 8 stops apart/)).toBeVisible();
  });

  test("privacy and terms pages load", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
    await page.goto("/terms");
    await expect(page.getByRole("heading", { name: "Terms" })).toBeVisible();
  });

  test("no horizontal overflow at 360px", async ({ page }) => {
    test.skip(!(await isMobileViewport(page)), "mobile viewport check");
    await page.goto("/");
    await waitForLoader(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("home has no axe violations", async ({ page }) => {
    await page.goto("/");
    await waitForLoader(page);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("station page has no axe violations", async ({ page }) => {
    await page.goto("/station/mirpur-10");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("404 page has no axe violations", async ({ page }) => {
    await page.goto("/station/no-such-station");
    await expect(page.getByRole("heading", { name: "Lost your train?" })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("./?id=1&lang=tr");
  await page.locator("[data-act=reset]").click();
});
test("five agents veto, replan, sail and export", async ({ page }) => {
  await expect(page.locator(".people button")).toHaveCount(5);
  const advance = () => page.locator("[data-act=step]").click();
  for (let i = 0; i < 4; i++) await advance();
  await expect(page.locator(".veto")).toContainText("Geçit");
  await expect(page.locator("#ocean .course")).toHaveCount(1);
  for (let i = 0; i < 4; i++) await advance();
  await expect(page.locator("#verdict")).toContainText("160 kredi");
  await page.waitForTimeout(500);
  if (process.env.SHOTS)
    await page.screenshot({ path: "docs/desktop.png", fullPage: true });
  await advance();
  await advance();
  await expect(page.locator(".approved")).toBeVisible();
  await expect(page.locator("#ocean .vessel")).toHaveCount(1);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator(".trace [data-act=export]").click(),
  ]);
  expect(await file.failure()).toBeNull();
  expect(file.suggestedFilename()).toBe("kovan-1.json");
  await page.locator(".trace [data-act=trace]").click();
  await expect(page.locator(".log")).toHaveCount(11);
});
test("custom limits and shared scenario", async ({ page }) => {
  await page.locator(".controls [data-act=edit]").click();
  await page.locator("[name=budget]").fill("20");
  await page.locator("[name=goal]").selectOption("2");
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL(/budget=20/);
  await page.reload();
  await page.locator("[data-act=reset]").click();
  await expect(page.locator(".strip")).toContainText("20 kredi");
  await page.locator(".trace [data-act=trace]").click();
  await expect(page.locator("dialog")).toContainText("Seferi durdurdum");
  await page.locator("[data-act=relax]").click();
  await expect(page.locator(".strip")).not.toContainText("20 kredi");
});
test("mobile search, English, mission 100, actor detail", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("[data-act=lang]").click();
  await page.locator("nav [data-act=library]").click();
  await expect(page.locator(".item")).toHaveCount(100);
  await page.locator("#search").fill("Grand island");
  await page.locator(".item").click();
  await page.locator("[data-act=reset]").click();
  await expect(page.locator("h1")).toHaveText("Grand island market");
  for (let i = 0; i < 3; i++) await page.locator("[data-act=step]").click();
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.waitForTimeout(400);
  if (process.env.SHOTS)
    await page.screenshot({ path: "docs/mobile.png", fullPage: true });
  await page.locator("[data-act=actor-3]").click();
  await expect(page.locator("dialog")).toContainText("Analyst");
});
test("pause, step, speed, replay, and seeking", async ({ page }) => {
  await page.locator("[data-act=speed]").click();
  await page.locator("[data-act=speed]").click();
  await page.locator("[data-act=toggle]").click();
  await expect(page.locator("article")).toHaveCount(2);
  await page.locator("[data-act=toggle]").click();
  await page.locator("#seek").press("End");
  await expect(page.locator(".approved")).toBeVisible();
  await page.locator("[data-act=toggle]").click();
  await expect(page.locator("article")).toHaveCount(1);
});
test("worker compares three priorities across 100 scenarios", async ({
  page,
}) => {
  await page.locator("[data-act=stats]").click();
  await page.locator("[data-act=compare]").click();
  await expect(page.locator(".meter")).toHaveCount(9, { timeout: 15000 });
  if (process.env.SHOTS) await page.screenshot({ path: "docs/benchmark.png" });
});

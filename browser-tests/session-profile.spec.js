"use strict";
/** Repeats learner cycles and reports memory and page size, for maintenance. */
const { test, expect } = require("@playwright/test");

// Chromium-only diagnostic: repeat identical authored interactions after warmup.
// GC is explicit to reduce allocation noise; retained heap is not a leak verdict.
test("repeat learner cycles and report retained heap and DOM counters", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:8000/");
  const cdp = await context.newCDPSession(page);
  await cdp.send("HeapProfiler.enable");
  /** How much memory and how many elements the page has now. */
  const measure = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    const heap = await cdp.send("Runtime.getHeapUsage");
    const dom = await cdp.send("Memory.getDOMCounters");
    return { heapUsedBytes: heap.usedSize, heapTotalBytes: heap.totalSize,
      documents: dom.documents, nodes: dom.nodes, listeners: dom.jsEventListeners };
  };
  /** Presses a button by its name. */
  const click = async name => {
    const b = page.getByRole("button", { name, exact: true });
    await expect(b).toBeVisible();
    return b.evaluate(control => {
      const start = performance.now(); control.click(); return performance.now() - start;
    });
  };
  /** One learner cycle: start playing, visit the café and order, recording memory and page counts. */
  const cycle = async () => {
    const values = [];
    for (const label of ["Start playing", "Visit the café", "I'd like a sandwich, please."]) values.push(await click(label));
    await expect(page.locator(".learner-speech .reply")).toHaveText("A sandwich. Would you like a drink with that?");
    for (const label of ["Open talk board", "Close talk board", "Leave conversation",
      "Make a café snack", "Add Bread"]) values.push(await click(label));
    await expect(page.locator(".cafe-stack svg")).toHaveCount(1);
    values.push(await click("Home"));
    await expect(page.getByRole("button", { name: "Start playing", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    return values;
  };
  try {
    await cycle(); await cycle(); // Discard warmup cycles.
    const before = await measure();
    const timings = [];
    for (let i = 0; i < 6; i++) timings.push(await cycle());
    const after = await measure();
    /** The middle of six numbers, so one slow run doesn't count. */
    const median = xs => { const a = [...xs].sort((a,b) => a-b); return (a[2]+a[3])/2; };
    const perActionMedianMs = timings[0].map((_,i) => Math.round(median(timings.map(t=>t[i]))*1000)/1000);
    console.log("PW_REPEAT_PROFILE " + JSON.stringify({
      viewport: [390,844], reducedMotion: true, warmup: 2, cycles: 6,
      labels: ["learner entry","café entry","reply","AAC open","AAC close","return hub","snack entry","ingredient","home reset"],
      perActionMedianMs, before, after
    }));
  } finally {
    await cdp.detach();
  }
});

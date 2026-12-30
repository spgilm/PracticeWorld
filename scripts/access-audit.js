"use strict";
/**
 * A wide accessibility audit of every screen, for a person to read. Runs in the "Accessibility audit" workflow against the
 * built site on port 8000. The tests in browser-tests/ keep what this finds from coming back; this looks for new kinds of problems.
 *   node scripts/access-audit.js <report folder> [part ...]     parts: rules themes reflow keyboard sizes tabs photos
 */
const fs = require("node:fs"),
  path = require("node:path");
const { chromium } = require("@playwright/test"),
  AxeBuilder = require("@axe-core/playwright").default;
const routes = require("../browser-tests/routes.js"),
  look = require("../browser-tests/access-kit.js");
const [out = "access-audit", ...parts] = process.argv.slice(2),
  base = "http://127.0.0.1:8000/";
/** Whether to run a part: all of them, or only the ones that were asked for. */
const want = part => !parts.length || parts.includes(part),
  report = {};
/** Writes down one finding under its part. */
const note = (part, text) => {
  (report[part] ||= []).push(text);
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  /** A fresh page in a window of this size, with motion turned down. `setup` runs in the page first. */
  async function open(size, setup, options = {}) {
    const page = await (await browser.newContext({ viewport: size, reducedMotion: "reduce", ...options })).newPage();
    page.on("pageerror", e => note("errors", e.message));
    await page.goto(base);
    if (setup) await page.evaluate(setup);
    return page;
  }
  /** Opens every screen in turn and runs `work` on it. A screen that won't open is noted and skipped. */
  async function each(page, part, work) {
    // Every screen of the app, one after another.
    for (const name of await routes.list(page)) {
      const ok = await routes.open(page, name);
      if (ok !== true) {
        note(part, name + ": NOT OPENED " + ok);
        continue;
      }
      try {
        await work(name);
      } catch (error) {
        note(part, name + ": " + error.message.split("\n")[0]);
      }
    }
  }
  const phone = { width: 390, height: 844 };

  if (want("rules")) {
    const page = await open(phone);
    /** Runs the axe rules for WCAG 2.2 AA and best practice on one screen and notes each problem. */
    await each(page, "rules", async name => {
      const { violations } = await new AxeBuilder({ page })
        .options({
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
          rules: { "label-content-name-mismatch": { enabled: true } }
        })
        .analyze();
      // Each broken rule, with where it is.
      for (const v of violations)
        note(
          "rules",
          v.id +
            " (" +
            v.impact +
            ") | " +
            name +
            " x" +
            v.nodes.length +
            " | " +
            v.nodes
              .slice(0, 2)
              .map(n => n.target.join(" ") + " :: " + n.html.slice(0, 140))
              .join(" || ")
        );
    });
  }
  if (want("themes"))
    // The three other themes, because each has its own colors.
    for (const theme of ["dark", "calm", "contrast"]) {
      const page = await open(phone);
      await page.evaluate(t => practiceDisplay.setTheme(t), theme);
      /** Checks color contrast on one screen in this theme. */
      await each(page, "theme " + theme, async name => {
        const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
        // Each pair of colors that is too close.
        for (const v of violations)
          note(
            "theme " + theme,
            name +
              " x" +
              v.nodes.length +
              " | " +
              v.nodes
                .slice(0, 3)
                .map(
                  n =>
                    n.target.join(" ") +
                    " " +
                    (n.any[0]?.data ? n.any[0].data.fgColor + " on " + n.any[0].data.bgColor + " " + n.any[0].data.contrastRatio : "")
                )
                .join(" || ")
          );
      });
    }
  if (want("reflow"))
    // The smallest phone: plain, with larger text, and with every comfort option on.
    for (const [label, setup] of [
      ["320", null],
      ["320 larger text", () => document.getElementById("large").click()],
      [
        "320 all comfort options",
        () => {
          document.getElementById("large").click();
          // Turn each comfort option on.
          for (const o of ["letters-wider", "lines-wider", "easy-font", "big-buttons"]) practiceDisplay.setOption(o, true);
        }
      ]
    ]) {
      const page = await open({ width: 320, height: 640 }, setup);
      await each(page, "reflow " + label, async name => {
        const found = [...(await page.evaluate(look.overflow)), ...(await page.evaluate(look.splitWords)).map(w => "split " + w)];
        if (found.length) note("reflow " + label, name + ": " + found.join(" ; "));
      });
    }
  if (want("sizes")) {
    const page = await open(phone);
    await each(page, "sizes", async name => {
      const { targets, text } = await page.evaluate(look.sizes);
      if (targets.length) note("small targets", name + ": " + targets.join(" ; "));
      if (text.length) note("small text", name + ": " + text.join(" ; "));
      const fixed = await page.evaluate(look.fixedText);
      if (fixed.length) note("text that does not grow", name + ": " + fixed.join(" ; "));
    });
  }
  if (want("keyboard"))
    // Tab through every screen on a phone, and on a laptop at 200 percent zoom.
    for (const [label, size] of [
      ["phone", phone],
      ["zoomed laptop", { width: 640, height: 400 }]
    ]) {
      const page = await open(size);
      await each(page, "keyboard " + label, async name => {
        // Each place where Tab goes wrong.
        for (const problem of await look.tabThrough(page)) note("keyboard " + label, name + ": " + problem);
      });
    }
  // The other pages of every window, which the sweeps don't open on their own.
  if (want("tabs"))
    // A phone and a laptop.
    for (const [label, size] of [
      ["phone", { width: 360, height: 780 }],
      ["laptop", { width: 1280, height: 800 }]
    ]) {
      const page = await open(size),
        folder = path.join(out, "tabs", label),
        seen = new Set();
      fs.mkdirSync(folder, { recursive: true });
      /** Looks at one photo of a screen for text that spills, words split across lines, things wider than the screen and lines that lean. */
      const check = async (name, photo) => {
        // Four ways a layout can go wrong.
        for (const [what, test] of [
          ["spills", look.spills],
          ["split words", look.splitWords],
          ["wider", look.overflow],
          ["left lines", look.crooked]
        ]) {
          const found = await page.evaluate(test);
          if (found.length) note("tabs", label + " " + name + ": " + what + ": " + found.slice(0, 5).join("; "));
        }
        if (photo)
          await page.screenshot({
            path: path.join(folder, name.replace(/[^a-z0-9-]+/gi, "_").slice(0, 90) + ".jpg"),
            type: "jpeg",
            quality: 60
          });
      };
      await each(page, "tabs", async name => {
        await check(name);
        await look.everyTab(page, seen, tab => check(tab, true));
      });
      note("tabs", label + ": " + seen.size + " tabs");
    }

  if (want("photos"))
    // Pictures of every screen in each look.
    for (const [label, setup, options] of [
      ["dark", () => practiceDisplay.setTheme("dark")],
      ["contrast", () => practiceDisplay.setTheme("contrast")],
      ["calm", () => practiceDisplay.setTheme("calm")],
      ["large", () => document.getElementById("large").click()],
      ["forced", null, { forcedColors: "active" }]
    ]) {
      const page = await open(phone, setup, options),
        folder = path.join(out, "photos", label);
      await page.addStyleTag({ content: "aside.sticker-card{display:none!important}" });
      fs.mkdirSync(folder, { recursive: true });
      /** Photographs one screen (scrolling a whole page first, so pictures load) and checks the photo. */
      await each(page, "photos", async name => {
        const whole = /^(page|town):/.test(name);
        if (whole)
          await page.evaluate(async () => {
            // Scroll down once, so pictures that load late are there.
            for (let y = 0; y < document.body.scrollHeight; y += 500) {
              scrollTo(0, y);
              await new Promise(done => setTimeout(done, 40));
            }
            scrollTo(0, 0);
          });
        await page.screenshot({
          fullPage: whole,
          path: path.join(folder, name.replace(/[^a-z0-9-]+/gi, "_") + ".jpg"),
          type: "jpeg",
          quality: 55
        });
      });
    }
  await browser.close();
  const text = Object.entries(report)
    .map(([part, lines]) => "## " + part + " (" + lines.length + ")\n" + lines.join("\n"))
    .join("\n\n");
  fs.writeFileSync(path.join(out, "report.txt"), text + "\n");
  console.log(
    Object.entries(report)
      .map(([part, lines]) => part + ": " + lines.length)
      .join("\n")
  );
})().catch(error => {
  console.error(error);
  process.exit(1);
});

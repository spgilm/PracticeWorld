"use strict";
/**
 * Takes the screenshots used by the About page, the case study and the README.
 * Also makes share.jpg, the picture that shows when someone shares a link to the site.
 * Runs in GitHub Actions (the Screenshots workflow, "Save the new pictures") against the built site on port 8000, using demo
 * mode so every screen has something in it. Output: screenshots/*.jpg (small JPEGs to save bandwidth).
 */
const path = require("node:path");
const { chromium } = require("@playwright/test");
const base = process.env.SHOTS_URL || "http://127.0.0.1:8000/";
const out = path.resolve(__dirname, "../screenshots");

const shots = [
  ["home", async page => {}],
  [
    "my-day",
    async page => {
      await page.evaluate(() => dayWorkspace.openMyDay());
    }
  ],
  [
    "steps",
    async page => {
      await page.evaluate(() => dayWorkspace.openSteps("stock-shelves"));
    }
  ],
  [
    "town",
    async page => {
      await page.evaluate(() => openTownWalk());
    }
  ],
  [
    "story",
    async page => {
      await page.evaluate(() => openSkillsPractice("skill-first-day"));
    }
  ],
  [
    "academy",
    async page => {
      await page.evaluate(() => openStaffAcademy());
    }
  ],
  [
    "course",
    async page => {
      await page.evaluate(() => openStaffAcademy("communication"));
    }
  ],
  // One picture for each feature page (scripts/feature-pages.json) that doesn't use a picture above.
  [
    "feature-town",
    async page => {
      await page.evaluate(() => openStreet());
    }
  ],
  [
    "feature-talk-board",
    async page => {
      await page.evaluate(() => openTalkBoard());
    }
  ],
  [
    "feature-work-week",
    async page => {
      await page.evaluate(() => openWorkWeek());
      await page.locator("dialog[open]").getByRole("button", { name: "Food service", exact: true }).first().click();
    }
  ],
  [
    "feature-practice-phone",
    async page => {
      await page.evaluate(() => openPracticePhone());
    }
  ],
  [
    "feature-paint",
    async page => {
      await page.evaluate(() => openPaint());
      await page.getByRole("button", { name: "Color: Sailboat" }).click();
      // Sky, sun, hills, both sails, boat, flag and water.
      await page.evaluate(() => {
        const colors = ["#8c97a3", "#f2b632", "#4f9a4b", "#e8743b", "#ffffff", "#8a5a3c", "#c9302c", "#3a7bd0"];
        colors.forEach((color, part) => {
          document.querySelector('.paint-colors [data-value="' + color + '"]').click();
          document.querySelectorAll(".paint-parts .street-door-list button")[part].click();
        });
        document.querySelector("dialog[open]").scrollTo(0, 0);
      });
    }
  ],
  [
    "feature-cooking",
    async page => {
      await page.evaluate(() => openCookAlong("pancakes"));
    }
  ],
  [
    "feature-calm-plan",
    async page => {
      await page.evaluate(() => openCalmPlan());
    }
  ],
  [
    "feature-staff-talks",
    async page => {
      await page.evaluate(async () => {
        await openStaffAcademy();
        document.querySelector('[data-tool="talks"]').click();
        document.querySelector('[data-item="worried-parent"]').click();
      });
    }
  ],
  [
    "feature-supporters",
    async page => {
      await page.evaluate(() => openSupporterCorner());
    }
  ],
  [
    "avatar",
    async page => {
      await page.evaluate(() => openAvatarEditor());
    }
  ]
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date(2026, 5, 15, 10, 30));
  await page.goto(base);
  await page.evaluate(async () => {
    localStorage.setItem("practiceworld.role.v1", "player");
    await practiceLoader.loadGroup("demo");
    demoMode.start(localStorage);
  });
  // Open each screen and take its picture.
  for (const [name, open] of shots) {
    await page.goto(base);
    // No demo bar, no focus ring from opening a screen by script, and no note about voices: this computer has none.
    await page.addStyleTag({
      content: ".demo-banner,.staff-voice{display:none!important}:focus-visible{outline-color:transparent!important}"
    });
    await open(page);
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(out, name + ".jpg"), type: "jpeg", quality: 72 });
    console.log("shot " + name);
  }
  // Home on a laptop, in the evening when the shop windows are lit.
  await page.clock.setFixedTime(new Date(2026, 5, 15, 18, 40));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base);
  await page.addStyleTag({ content: ".demo-banner{display:none!important}" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(out, "laptop.jpg"), type: "jpeg", quality: 74 });
  // The link preview: the town, with the name and what it is for.
  await page.setViewportSize({ width: 1200, height: 630 });
  /** Puts the town picture and the name on a card for the link preview. */
  await page.evaluate(() => {
    const card = document.createElement("div"),
      art = sceneWithPeople(
        "banner",
        "share-art",
        [
          { name: "Player", doing: "wave" },
          { name: "Sofia", doing: "cup" },
          { name: "Kwame", doing: "clipboard" }
        ],
        { phase: "day", season: "summer" }
      );
    card.style.cssText =
      "position:fixed;inset:0;z-index:99999;overflow:hidden;background:#1b2150;font-family:'Atkinson Hyperlegible',sans-serif";
    // Like the top of Home on a laptop: words on a dark block, the town beside it.
    art.style.cssText = "position:absolute;right:0;top:0;width:640px;height:630px";
    const text = document.createElement("div");
    text.style.cssText =
      "position:absolute;left:64px;top:0;bottom:0;width:450px;display:flex;flex-direction:column;justify-content:center;gap:18px;color:#fff";
    text.innerHTML =
      '<div style="font-size:34px;font-weight:700;color:#ffcf4a">PracticeWorld</div><div style="font-size:62px;line-height:1.05;font-weight:700;letter-spacing:-.02em">Practice everyday life at your own pace.</div><div style="font-size:27px;line-height:1.35;color:#d5e2f2">Life, work and community skills for adults with IDD, and training for support staff.</div>';
    card.append(art, text);
    document.body.append(card);
  });
  await page.evaluate(() => Promise.all([400, 700].map(w => document.fonts.load(w + ' 40px "Atkinson Hyperlegible"'))));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, "share.jpg"), type: "jpeg", quality: 82 });
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});

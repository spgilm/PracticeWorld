"use strict";
/**
 * Films the tour video for the case study page (roadmap item 93). Runs in GitHub Actions against the built site on port 8000.
 * The app plays inside a frame with a caption band under it, so captions never cover the app. Chrome's screencast gives the
 * pictures and FFmpeg joins them. Output: media/video/tour.mp4, tour.webm and tour.jpg (the still picture).
 */
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  { execFileSync } = require("node:child_process");
const { chromium } = require("@playwright/test");
const scenes = require("./demo-scenes.js");
const base = "http://127.0.0.1:8000/",
  out = path.resolve(__dirname, "../media/video"),
  WIDTH = 1280,
  HEIGHT = 720,
  BAND = 92;
/** Waits this many milliseconds. */
const wait = ms => new Promise(done => setTimeout(done, ms));

const shell = `<!doctype html><meta charset="utf-8"><title>Tour</title><style>
@font-face{font-family:A;src:url(src/fonts/atkinson-hyperlegible-latin-700-normal.woff2);font-weight:700}
html,body{margin:0;height:100%;overflow:hidden;background:#1b2150}
iframe{display:block;border:0;width:${WIDTH}px;height:${HEIGHT - BAND}px;background:#fff}
#band{height:${BAND}px;display:grid;place-items:center;padding:0 70px;box-sizing:border-box;color:#fff;font:700 25px/1.25 A,system-ui,sans-serif;text-align:center;text-wrap:balance}
#dot{position:fixed;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:#ffcf4acc;border:3px solid #1b2150;box-sizing:border-box;transform:translate(640px,420px);transition:transform .7s cubic-bezier(.4,0,.2,1),opacity .4s;opacity:0}
#dot.on{opacity:1}
#dot.press{background:#fff}
</style><iframe id="app" src="./"></iframe><div id="band"></div><div id="dot"></div>`;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), "pw-tour-"));
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT } });
  const page = await context.newPage();
  page.on("pageerror", e => console.log("page error: " + e.message));
  await context.route("**/tour-shell.html", route => route.fulfill({ contentType: "text/html", body: shell }));
  // A summer morning, so the town is bright whenever this is filmed.
  await page.clock.setFixedTime(new Date(2026, 5, 15, 10, 30));
  await page.goto(base);
  await page.evaluate(async () => {
    localStorage.setItem("practiceworld.role.v1", "player");
    await practiceLoader.loadGroup("demo");
    demoMode.start(localStorage);
  });
  await page.goto(base + "tour-shell.html");
  /** The app, which runs in a frame above the band of words. */
  const app = () => page.frames().find(f => f !== page.mainFrame());
  await app().locator("#home").waitFor({ state: "attached" });
  /** Hides the note that this is a demo, which the band says, and the line around what has the keyboard. Switch scanning keeps its own. */
  const style = () =>
    app().addStyleTag({
      content: ".demo-banner{display:none!important}:focus-visible:not([class*=scan]),.town-hero{outline-color:transparent!important}"
    });
  await style();

  /** Puts the words of this scene in the band. */
  const say = text =>
    page.evaluate(t => {
      document.getElementById("band").textContent = t;
    }, text);
  /** Moves the dot to a control and presses it. */
  async function press(target, settle = 900) {
    const node = typeof target === "string" ? app().locator(target).first() : target;
    await node.scrollIntoViewIfNeeded();
    const box = await node.boundingBox();
    if (box)
      await page.evaluate(
        ([x, y]) => {
          const d = document.getElementById("dot");
          d.classList.add("on");
          d.style.transform = "translate(" + x + "px," + y + "px)";
        },
        [box.x + box.width / 2, box.y + box.height / 2]
      );
    await wait(850);
    await page.evaluate(() => {
      const d = document.getElementById("dot");
      d.classList.add("press");
      setTimeout(() => d.classList.remove("press"), 220);
    });
    await node.click();
    await wait(settle);
    await page.evaluate(() => {
      clearTimeout(globalThis.fade);
      globalThis.fade = setTimeout(() => document.getElementById("dot").classList.remove("on"), 500);
    });
  }
  /** Runs something inside the app. */
  const run = (fn, arg) => app().evaluate(fn, arg);
  /** Closes every open window. */
  const close = () => run(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  /** Scrolls the open window, or the page, and waits for it to arrive. */
  const scroll = (y, ms = 1200) =>
    run(
      ([top]) => {
        const d = [...document.querySelectorAll("dialog[open]")].pop() || document.scrollingElement;
        d.scrollTo({ top, behavior: "smooth" });
      },
      [y]
    ).then(() => wait(ms));

  const act = {
    home: async () => {
      await wait(1500);
      await scroll(260);
      await scroll(0, 700);
    },
    /** My day: open it and tick something off. */
    day: async () => {
      await run(() => dayWorkspace.openMyDay());
      await wait(1700);
      await press(
        app()
          .getByRole("button", { name: /^First, then/ })
          .first(),
        1500
      );
    },
    /** A routine, one step at a time. */
    steps: async () => {
      await run(() => {
        scrollTo(0, 0);
        dayWorkspace.openSteps("stock-shelves");
      });
      await wait(1300);
      const next = app()
        .getByRole("button", { name: /^(Next|Done, next|Next step)/ })
        .first();
      if (await next.count()) await press(next);
    },
    /** A story: read it and pick an answer. */
    story: async () => {
      await run(() => openSkillsPractice("skill-first-day"));
      await wait(1500);
      const pick = app().locator("dialog[open] .lesson-answer, dialog[open] .choices button, dialog[open] .story-choice").first();
      if (await pick.count()) await press(pick, 900);
      // Back to the picture at the top, after the answer at the bottom.
      await scroll(0, 900);
    },
    /** Main street. */
    town: async () => {
      await close();
      await run(() => openMainStreet());
      await wait(1800);
      await scroll(260);
    },
    /** The café: make an order. */
    cafe: async () => {
      await close();
      await run(() => openCafePlay());
      await wait(900);
      // Bread, lettuce and tomato go on the plate.
      for (const n of [0, 2, 3]) await press(app().locator(".cafe-ingredient").nth(n), 350);
    },
    /** A hobby: golf. */
    hobby: async () => {
      await run(() => openMiniGolf());
      await wait(1200);
      // Up the side of the course, then around the corner and into the cup.
      await app()
        .getByRole("button", { name: /^Hole 2/ })
        .click();
      await wait(500);
      const course = app().locator(".hobby-stage>svg");
      // Two taps on the course send the ball around the corner.
      for (const [x, y] of [
        [122, 104],
        [318, 102]
      ]) {
        const box = await course.boundingBox();
        await course.click({ position: { x: (x * box.width) / 420, y: (y * box.height) / 460 } });
        await wait(2300);
      }
    },
    /** The talk board: build "I want water" and say it. */
    talk: async () => {
      await run(() => openTalkBoard());
      await wait(900);
      // Presses three words to make a sentence.
      for (const word of ["I", "want", "water"])
        await press(
          app()
            .locator(".talk-cell")
            .filter({ has: app().locator("span:last-child", { hasText: new RegExp("^" + word + "$") }) })
            .first(),
          250
        );
      await scroll(0, 1600);
    },
    /** High contrast and switch scanning. */
    access: async () => {
      await close();
      await run(() => {
        document.getElementById("home").click();
        practiceDisplay.setTheme("contrast");
        practiceScanner.mode.set("step");
        practiceScanner.apply();
      });
      await wait(900);
      // Lets the switch scanner move on six times.
      for (let i = 0; i < 6; i++) {
        await run(() => practiceScanner.step());
        await wait(750);
      }
    },
    /** The Staff academy. */
    academy: async () => {
      await run(() => {
        practiceScanner.mode.set("off");
        practiceScanner.apply();
        practiceDisplay.setTheme("standard");
        return openStaffAcademy();
      });
      await wait(1800);
      await scroll(380);
    },
    /** Pick a state and see its reporting rules. */
    states: async () => {
      await scroll(0, 500);
      await app().locator("#academy-state-find").pressSequentially("Ohio", { delay: 90 });
      await wait(500);
      await run(() => openStaffAcademy("reporting")).catch(() => {});
      await wait(900);
      const rules = app().locator(".academy-state-rules").last();
      if (await rules.count()) await rules.evaluate(n => n.scrollIntoView({ behavior: "smooth", block: "center" }));
      await wait(1500);
    },
    /** The academy in Spanish. */
    language: async () => {
      await close();
      await run(() => {
        practiceLanguage.set("es");
        return openStaffAcademy();
      });
      await wait(1500);
      await scroll(300);
    },
    /** Back to English and Home, for the last picture. */
    end: async () => {
      await close();
      // The mouse rests on the band, so no picture lights up under it.
      await page.mouse.move(640, HEIGHT - 20);
      await run(() => {
        practiceLanguage.set("en");
        document.getElementById("home").click();
        scrollTo(0, 0);
      });
      await wait(1200);
    }
  };

  const client = await context.newCDPSession(page),
    shots = [];
  client.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    client.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    const file = path.join(frames, String(shots.length).padStart(5, "0") + ".jpg");
    fs.writeFileSync(file, Buffer.from(data, "base64"));
    shots.push([file, metadata.timestamp]);
  });
  await client.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: WIDTH, maxHeight: HEIGHT, everyNthFrame: 1 });
  // Every scene stays long enough to read its words.
  for (const [id, text] of scenes) {
    const from = Date.now(),
      read = Math.max(4200, text.split(/\s+/).length * 330 + 1600);
    await say(text);
    try {
      await act[id]();
      console.log("scene " + id + ": " + (Date.now() - from) + " ms");
    } catch (error) {
      console.log("::error::scene " + id + ": " + error.message.split("\n")[0]);
      process.exitCode = 1;
    }
    await wait(Math.max(0, read - (Date.now() - from)));
    if (process.env.STILLS) await page.screenshot({ path: path.join(process.env.STILLS, id + ".jpg"), type: "jpeg", quality: 70 });
  }
  const end = Date.now() / 1000;
  await client.send("Page.stopScreencast");
  await browser.close();

  // Each picture stays on screen until the next one arrived.
  const lines = shots.flatMap(([file, at], i) => [
    "file '" + file + "'",
    "duration " + Math.max(0.001, (shots[i + 1] ? shots[i + 1][1] : end) - at).toFixed(4)
  ]);
  const list = path.join(frames, "list.txt");
  fs.writeFileSync(list, lines.join("\n") + "\nfile '" + shots.at(-1)[0] + "'\n");
  /** Runs ffmpeg, which turns the pictures into a video. */
  const ff = (...args) => execFileSync("ffmpeg", ["-nostdin", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
  const input = ["-f", "concat", "-safe", "0", "-i", list, "-vf", "fps=25,format=yuv420p"];
  ff(...input, "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-movflags", "+faststart", path.join(out, "tour.mp4"));
  // A second copy for browsers without H.264, such as some Linux builds of Firefox and Chromium.
  ff(...input, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38", "-row-mt", "1", "-cpu-used", "2", path.join(out, "tour.webm"));
  // Just after the start, when Home is still at its top.
  ff("-ss", "0.8", "-i", path.join(out, "tour.mp4"), "-frames:v", "1", "-q:v", "5", path.join(out, "tour.jpg"));
  const seconds = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, "tour.mp4")])
    .toString()
    .trim();
  console.log(
    "tour.mp4: " + (fs.statSync(path.join(out, "tour.mp4")).size / 1e6).toFixed(2) + " MB, " + seconds + " s, " + shots.length + " pictures"
  );
})().catch(error => {
  console.error(error);
  process.exit(1);
});

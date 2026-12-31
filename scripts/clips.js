"use strict";
/**
 * Films the six short, silent clips on the About page (roadmap item 109). Runs in GitHub Actions against the built site on
 * port 8000, right after the tour video. The list and the words are in scripts/clips.json.
 * Output: media/video/clip-<id>.mp4, .webm and .jpg (the still picture shown before a clip plays).
 */
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  { execFileSync } = require("node:child_process");
const { chromium } = require("@playwright/test");
const clips = require("./clips.json");
const base = "http://127.0.0.1:8000/",
  out = path.resolve(__dirname, "../media/video"),
  WIDTH = 900,
  HEIGHT = 720,
  SECONDS = 8;
/** Waits this many milliseconds. */
const wait = ms => new Promise(done => setTimeout(done, ms));

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  // Films the clips one by one, each in a new window at the same made-up time.
  for (const { id } of clips) {
    const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT } }),
      page = await context.newPage();
    page.on("pageerror", e => console.log("page error: " + e.message));
    await page.clock.setFixedTime(new Date(2026, 5, 15, 10, 30));
    await page.goto(base);
    await page.evaluate(async () => {
      localStorage.setItem("practiceworld.role.v1", "player");
      await practiceLoader.loadGroup("demo");
      demoMode.start(localStorage);
    });
    await page.goto(base);
    await page.locator("#home").waitFor({ state: "attached" });
    await page.addStyleTag({
      content:
        ".demo-banner,.staff-voice{display:none!important}:focus-visible:not([class*=scan]){outline-color:transparent!important}#film-dot{position:fixed;z-index:99999;left:0;top:0;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;background:#ffcf4acc;border:3px solid #1b2150;box-sizing:border-box;pointer-events:none;transition:transform .5s ease;transform:translate(450px,660px)}"
    });
    /** A dot shows where the tap lands. It sits in the open dialog, so the dialog can't cover it. */
    const press = async (node, settle) => {
      await node.scrollIntoViewIfNeeded();
      const box = await node.boundingBox();
      if (box)
        await page.evaluate(
          /** Moves the dot that shows where a tap lands in the film. */
          ([x, y]) => {
            let dot = document.getElementById("film-dot");
            if (!dot) {
              dot = document.createElement("i");
              dot.id = "film-dot";
              dot.setAttribute("aria-hidden", "true");
            }
            const home = [...document.querySelectorAll("dialog[open]")].pop() || document.body;
            if (dot.parentNode !== home) {
              home.append(dot);
              dot.getBoundingClientRect();
            }
            dot.style.transform = "translate(" + x + "px," + y + "px)";
          },
          [box.x + box.width / 2, box.y + box.height / 2]
        );
      await wait(600);
      await node.click();
      await wait(settle);
    };
    /** Scrolls the open window, or the page when no window is open. */
    const scroll = top =>
      page.evaluate(y => {
        const d = [...document.querySelectorAll("dialog[open]")].pop() || document.scrollingElement;
        d.scrollTo({ top: y, behavior: "smooth" });
      }, top);
    const act = {
      story: [
        () => openSkillsPractice("skill-first-day"),
        async () => {
          await wait(1600);
          await press(page.locator("dialog[open] .lesson-answer, dialog[open] .choices button, dialog[open] .story-choice").first(), 2600);
        }
      ],
      fishing: [
        () => openFishing(),
        /** Fishing: cast, wait for a bite and pull it in. */
        async () => {
          await wait(700);
          const lake = page.locator(".hobby-stage>svg");
          await lake.click({ position: { x: 260, y: 170 } });
          await page.getByRole("button", { name: "Pull it in", exact: true }).waitFor();
          await wait(700);
          await lake.click({ position: { x: 260, y: 170 } });
          await wait(2200);
        }
      ],
      talk: [
        () => openTalkBoard(),
        /** Talk: say I want water on the board. */
        async () => {
          await wait(700);
          // Presses three words to make a sentence.
          for (const word of ["I", "want", "water"])
            await press(
              page
                .locator(".talk-cell")
                .filter({ has: page.locator("span:last-child", { hasText: new RegExp("^" + word + "$") }) })
                .first(),
              700
            );
          await scroll(0);
        }
      ],
      shift: [
        () => openCafePlay(),
        async () => {
          await page.evaluate(() => document.querySelector(".cafe-counter").scrollIntoView({ block: "start" }));
          await wait(900);
          // Bread, lettuce and tomato go on the plate.
          for (const n of [0, 2, 3]) await press(page.locator(".cafe-ingredient").nth(n), 900);
        }
      ],
      course: [
        () => openStaffAcademy("seizure"),
        async () => {
          await wait(1700);
          await scroll(320);
          await wait(2200);
          await scroll(640);
        }
      ],
      switch: [
        () => {
          practiceScanner.mode.set("step");
          practiceScanner.apply();
        },
        async () => {
          // Lets the switch scanner move on eight times.
          for (let i = 0; i < 8; i++) {
            await wait(800);
            await page.evaluate(() => practiceScanner.step());
          }
        }
      ]
    }[id];
    await page.evaluate(act[0]);
    await wait(1500);
    const frames = fs.mkdtempSync(path.join(os.tmpdir(), "pw-clip-")),
      shots = [],
      client = await context.newCDPSession(page);
    client.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      client.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
      const file = path.join(frames, String(shots.length).padStart(5, "0") + ".jpg");
      fs.writeFileSync(file, Buffer.from(data, "base64"));
      shots.push([file, metadata.timestamp]);
    });
    await client.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: WIDTH, maxHeight: HEIGHT, everyNthFrame: 1 });
    const from = Date.now();
    try {
      await act[1]();
    } catch (error) {
      console.log("::error::clip " + id + ": " + error.message.split("\n")[0]);
      process.exitCode = 1;
    }
    await wait(Math.max(600, SECONDS * 1000 - (Date.now() - from)));
    const end = Date.now() / 1000;
    await client.send("Page.stopScreencast");
    await context.close();
    // Each picture stays on screen until the next one arrived.
    const list = path.join(frames, "list.txt");
    fs.writeFileSync(
      list,
      shots
        .map(([file, at], i) => "file '" + file + "'\nduration " + Math.max(0.001, (shots[i + 1] ? shots[i + 1][1] : end) - at).toFixed(4))
        .join("\n") +
        "\nfile '" +
        shots.at(-1)[0] +
        "'\n"
    );
    /** Runs ffmpeg, which turns the pictures into a video. */
    const ff = (...args) => execFileSync("ffmpeg", ["-nostdin", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
    /** Where a clip is saved, as a video or as its first picture. */
    const file = ext => path.join(out, "clip-" + id + "." + ext),
      input = ["-f", "concat", "-safe", "0", "-i", list, "-t", "10", "-vf", "fps=20,scale=720:576:flags=lanczos,format=yuv420p"];
    ff(...input, "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-movflags", "+faststart", file("mp4"));
    ff(...input, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "41", "-row-mt", "1", "-cpu-used", "2", file("webm"));
    ff("-i", file("mp4"), "-vf", "select=eq(n\\,8)", "-frames:v", "1", "-q:v", "6", file("jpg"));
    if (process.env.STILLS)
      ff(
        "-i",
        file("mp4"),
        "-vf",
        "fps=1,scale=360:-1,tile=5x2",
        "-frames:v",
        "1",
        "-q:v",
        "5",
        path.join(process.env.STILLS, "clip-" + id + ".jpg")
      );
    console.log(
      "clip-" +
        id +
        ": " +
        ["mp4", "webm", "jpg"].map(e => e + " " + Math.round(fs.statSync(file(e)).size / 1000) + " KB").join(", ") +
        ", " +
        shots.length +
        " pictures"
    );
  }
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});

/** Page 44 of the roadmap: getting out of a row, a longer first stop, trying a speed, resting the eyes, close choices, and keys that go to the right place. */
const { test, expect } = require("@playwright/test");
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
const url = "http://127.0.0.1:8000/";
/** Opens the third round of the camping trip, where the fire is still red. */
const camp = async page => {
  await page.evaluate(() => openCamping(2));
  const d = page.getByRole("dialog", { name: "A night of camping" });
  await expect(d.locator(".hobby-say")).toContainText("Back to bedtime.");
  return d;
};
/** Presses Space until the thing is highlighted in this way: "scan-row" with its row, or "scan-now" alone. */
async function spaceTo(page, thing, how) {
  for (let i = 0; i < 60; i++) {
    if (await thing.evaluate((n, c) => n.classList.contains(c), how)) return;
    await page.keyboard.press("Space");
  }
  throw new Error("The highlight never came to it");
}

test("the end of a row leads back to the rows, and nothing is picked (862)", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => {
    practiceScanner.mode.set("step");
    practiceScanner.apply();
  });
  const d = await camp(page),
    bed = d.locator('[data-action="bed"]'),
    back = page.locator(".scan-back");
  await d.locator(".hobby-keys summary").click();
  await spaceTo(page, bed, "scan-row");
  await page.keyboard.press("Enter");
  await expect(bed).toHaveClass(/scan-now/);
  // The two answers beside each other, and then the way back.
  await page.keyboard.press("Space");
  await expect(d.locator('[data-action="water"]')).toHaveClass(/scan-now/);
  await expect(back).toHaveCount(0);
  await page.keyboard.press("Space");
  await expect(back).toHaveText("Back to the rows");
  await expect(d.locator(".scan-now:not(.scan-back)")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(back).toHaveCount(0);
  await expect(bed).toHaveClass(/scan-row/);
  await expect(d.locator(".hobby-say")).toContainText("Back to bedtime.");
});

test("the first stop on a new screen can be longer, and the next ones are not (863)", async ({ page }) => {
  await page.clock.install();
  await page.goto(url);
  await page.evaluate(() => {
    const d = dayWorkspace.open("Four rows", { tools: false });
    for (const name of ["First", "Second", "Third"]) {
      const b = button(name, () => {});
      b.style.cssText = "display:block;width:100%";
      d.append(b);
    }
    practiceScanner.mode.set("auto");
    practiceScanner.setMore("wait", 3);
  });
  /** The row the highlight is on. */
  const row = () => page.evaluate(() => practiceScanner.state().row);
  expect(await row()).toBe(0);
  await page.clock.runFor(3000);
  expect(await row()).toBe(0);
  await page.clock.runFor(1600);
  expect(await row()).toBe(1);
  await page.clock.runFor(1600);
  expect(await row()).toBe(2);
});

test("a speed is tried on pictures only, and the old one stays until someone uses the new one (865)", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openSteadyHelp("switch"));
  const d = page.getByRole("dialog", { name: "Switch, eye gaze, touch and keys" }),
    trial = d.locator(".speed-trial"),
    say = trial.getByRole("status"),
    lit = page.locator(".scan-row,.scan-now");
  const speed = () => page.evaluate(() => practiceScanner.speed.get());
  await trial.locator("summary").click();
  await expect(say).toHaveText("You use Medium now.");
  await trial.getByRole("button", { name: "Very slow", exact: true }).click();
  await expect(say).toHaveText("You use Medium now. You are trying Very slow.");
  await trial.getByRole("button", { name: "Try it on the pictures" }).click();
  await expect(trial.locator(".speed-sample .scan-row")).toHaveCount(3);
  await expect(lit).toHaveCount(3);
  await page.keyboard.press("Enter");
  await expect(trial.locator(".scan-now")).toHaveText(/Sun/);
  await page.keyboard.press("Enter");
  await expect(say).toHaveText("You picked: Sun.");
  await trial.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(say).toContainText("The practice stopped.");
  await expect(lit).toHaveCount(0);
  expect(await speed()).toBe("1500");
  await trial.getByRole("button", { name: "Keep my old speed" }).click();
  await expect(say).toHaveText("You use Medium now.");
  await trial.getByRole("button", { name: "Slow", exact: true }).click();
  await trial.getByRole("button", { name: "Use this speed" }).click();
  await expect(say).toHaveText("You use Slow now.");
  expect(await speed()).toBe("2500");
  // Closing the window in the middle of a practice ends it, too.
  await trial.getByRole("button", { name: "Try it on the pictures" }).click();
  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
  await expect(lit).toHaveCount(0);
});

test.describe("with a pointer that rests", () => {
  test.use({ viewport: { width: 1000, height: 900 } });
  /** Turns dwell on with the shortest rest. */
  const dwell = page =>
    page.evaluate(() => {
      practiceScanner.mode.set("dwell");
      practiceScanner.rest.set("600");
      practiceScanner.apply();
    });

  test("the place to rest above the answers does nothing, and it can be turned off (866)", async ({ page }) => {
    await page.goto(url);
    await dwell(page);
    await page.evaluate(() => openSkillsPractice("skill-dg-answer"));
    const answers = page.locator("dialog[open] .lesson-choices").first(),
      place = () => answers.evaluate(n => getComputedStyle(n, "::before").content);
    await expect(answers).toBeVisible();
    expect(await place()).toContain("Rest your eyes here");
    await answers.scrollIntoViewIfNeeded();
    const box = await answers.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + 40);
    await page.waitForTimeout(1000);
    await expect(page.locator(".dwell-ring")).toHaveCount(0);
    await expect(page.locator("dialog[open] .lesson-feedback")).toHaveCount(0);
    await page.evaluate(() => practiceScanner.setMore("rest", false));
    expect(await place()).toBe("none");
  });

  test("the next answer in the same place waits until the pointer has been somewhere else (867)", async ({ page }) => {
    await page.goto(url);
    await dwell(page);
    await page.evaluate(() => {
      window.answered = [];
      const wall = document.createElement("div");
      wall.style.cssText = "position:fixed;inset:0;z-index:9999;background:#fff";
      /** One answer. Picking it brings the next one to the same place. */
      const add = n => {
        const b = document.createElement("button");
        b.textContent = "Answer " + n;
        b.style.cssText = "position:absolute;left:40px;top:40px;width:260px;height:120px";
        b.onclick = () => {
          window.answered.push(n);
          b.remove();
          add(n + 1);
        };
        wall.append(b);
      };
      add(1);
      document.body.append(wall);
    });
    const answered = () => page.evaluate(() => window.answered);
    await page.mouse.move(700, 700);
    await page.mouse.move(160, 100);
    await expect.poll(answered).toEqual([1]);
    // A hand or a gaze is never quite still.
    await page.mouse.move(163, 102);
    await page.waitForTimeout(1200);
    expect(await answered()).toEqual([1]);
    await expect(page.locator(".dwell-ring.is-waiting")).toHaveCount(1);
    await page.mouse.move(700, 700);
    await page.waitForTimeout(400);
    await page.mouse.move(160, 100);
    await expect.poll(answered).toEqual([1, 2]);
  });

  test("closing by gaze can ask for a second look, and Escape and a click close at once (869)", async ({ page }) => {
    await page.goto(url);
    await dwell(page);
    await page.evaluate(() => practiceScanner.setMore("close", true));
    const d = page.getByRole("dialog", { name: "My draft" }),
      open = () => page.evaluate(() => void dayWorkspace.open("My draft", { tools: false }).append(el("p", "Some words."))),
      /** Moves the pointer to the middle of something. */
      lookAt = async thing => {
        const box = await thing.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      };
    await page.mouse.move(2, 2);
    await open();
    await lookAt(d.locator(".dialog-exit"));
    await expect(d.locator(".gaze-note")).toHaveText("Look away, then look again to close.");
    await page.waitForTimeout(900);
    await expect(d, "looking on doesn't close it").toBeVisible();
    await lookAt(d.locator("p").first());
    await page.waitForTimeout(400);
    await lookAt(d.locator(".dialog-exit"));
    await expect(d).toHaveCount(0);
    await open();
    await page.keyboard.press("Escape");
    await expect(d).toHaveCount(0);
    await open();
    await d.locator(".dialog-exit").click();
    await expect(d).toHaveCount(0);
  });
});

test("a tap near two things shows them bigger first, and Go back changes nothing (870)", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => {
    practiceScanner.setMore("bigger", true);
    window.tapped = [];
    const d = dayWorkspace.open("Close together", { tools: false }),
      row = el("div");
    row.style.cssText = "display:flex;gap:6px;margin:60px 0";
    // Two small buttons beside each other, and a wide one further down.
    for (const name of ["Left", "Right"]) {
      const b = button(name, () => window.tapped.push(name));
      b.style.cssText = "width:110px;height:60px;margin:0";
      row.append(b);
    }
    const wide = button("Far away", () => window.tapped.push("Far away"));
    wide.style.cssText = "width:300px;height:120px;margin:80px 0 60px";
    d.append(row, wide);
  });
  await expect.poll(() => page.evaluate(() => typeof window.pickBigger)).toBe("function");
  const d = page.getByRole("dialog", { name: "Close together" }),
    ask = page.getByRole("dialog", { name: "Which one?" }),
    tapped = () => page.evaluate(() => window.tapped);
  await d.getByRole("button", { name: "Far away" }).click();
  await expect(ask).toHaveCount(0);
  expect(await tapped()).toEqual(["Far away"]);
  const edge = { position: { x: 104, y: 30 } };
  await d.getByRole("button", { name: "Left", exact: true }).click(edge);
  await expect(ask.locator(".bigger-list button")).toHaveText(["Left", "Right"]);
  expect(await tapped()).toEqual(["Far away"]);
  await ask.getByRole("button", { name: "Go back" }).click();
  await expect(ask).toHaveCount(0);
  await expect(d).toBeVisible();
  expect(await tapped()).toEqual(["Far away"]);
  await d.getByRole("button", { name: "Left", exact: true }).click(edge);
  await ask.getByRole("button", { name: "Right", exact: true }).click();
  await expect(ask).toHaveCount(0);
  expect(await tapped()).toEqual(["Far away", "Right"]);
});

test("one key goes to the answers and back to the title, and another to the tools and back, also after Quiet (871, 872)", async ({ page }) => {
  await page.goto(url);
  const d = await camp(page),
    water = d.locator('button[data-action="water"]'),
    quiet = d.getByRole("button", { name: "Quiet space" });
  await page.keyboard.press("c");
  await expect(d.locator('button[data-action="bed"]')).toBeFocused();
  await page.keyboard.press("c");
  await expect(d.getByRole("heading", { level: 2 })).toBeFocused();
  await water.focus();
  await page.keyboard.press("b");
  await expect(d.locator(".trip-row button:focus")).toHaveCount(1);
  await page.keyboard.press("b");
  await expect(water).toBeFocused();
  await quiet.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog.quiet-space[open]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(quiet).toBeFocused();
  await page.keyboard.press("b");
  await expect(water).toBeFocused();
  // The tool used last is remembered, too.
  await page.keyboard.press("b");
  await expect(quiet).toBeFocused();
  // The list shows the keys of this window. The ones for the pages are in the part that is closed.
  await page.keyboard.press("?");
  const list = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await expect(list.getByRole("heading", { level: 3 })).toHaveText("These work in A night of camping");
  await expect(list.getByText("Go between my answer and the tools")).toBeVisible();
  await expect(list.getByText("Go Home")).toBeHidden();
});

test("a key that is held down gives one answer (867)", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => {
    window.answered = [];
    const d = dayWorkspace.open("One at a time", { tools: false });
    /** One answer. Picking it brings the next one, with the focus on it. */
    const add = n => {
      const b = button("Answer " + n, () => {
        window.answered.push(n);
        b.remove();
        add(n + 1);
      });
      d.append(b);
      b.focus();
    };
    add(1);
  });
  const answered = () => page.evaluate(() => window.answered);
  for (let i = 0; i < 4; i++) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  expect(await answered()).toEqual([1]);
  await page.keyboard.press("Enter");
  expect(await answered()).toEqual([1, 2]);
});

test("a hint can be read again, and the question too, until the step changes (880)", async ({ page }) => {
  await page.goto(url);
  const d = await camp(page),
    say = d.locator(".hobby-say");
  await d.locator(".hobby-keys summary").click();
  await expect(d.getByRole("button", { name: "The question again" })).toBeHidden();
  await d.locator('button[data-action="bed"]').click();
  await expect(say).toContainText("A red fire can grow again");
  await d.getByRole("button", { name: "The question again" }).click();
  await expect(say).toContainText("Back to bedtime.");
  await d.getByRole("button", { name: "The last hint" }).click();
  await expect(say).toContainText("A red fire can grow again");
  await d.locator('button[data-action="water"]').click();
  await expect(say).toContainText("Steam comes up.");
  await expect(d.getByRole("button", { name: /^The (question again|last hint)$/ })).toHaveCount(0);
});

test("what is in the picture is told when someone asks, and it is new for each step (876)", async ({ page }) => {
  await page.goto(url);
  const d = await camp(page),
    places = d.locator(".trip-places");
  await d.locator(".hobby-keys summary").click();
  await expect(places).toBeHidden();
  await d.getByRole("button", { name: "Where things are in the picture" }).click();
  await expect(places).toHaveText(
    "There are 3 things to pick. Bottom left: Go to bed. Bottom middle: Pour water on it. Bottom right: Ask Omar what to do."
  );
  await expect(d.locator(".hobby-say")).toContainText("Back to bedtime.");
  await d.locator('button[data-action="water"]').click();
  await expect(places).toBeHidden();
});

test("a payslip is heard row by row, and hearing it answers nothing (877)", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openKits("payslip"));
  const d = page.locator("dialog[open]").last(),
    said = d.locator(".row-said"),
    press = name => d.getByRole("button", { name, exact: true }).click();
  await d.locator(".row-reader summary").click();
  await press("Next row");
  await expect(said).toHaveText("Row 1 of 7. The line: Name. It says: You.");
  await press("Next row");
  await expect(said).toHaveText("Row 2 of 7. The line: Hours. It says: 20.");
  await expect(d.locator(".kit-line.is-read")).toHaveCount(1);
  await press("Across this row");
  await press("Across this row");
  await expect(said).toHaveText("It says: 20.");
  await expect(d.locator(".kit-ask")).toContainText("1 of 3");
  await expect(d.locator(".kit-line.is-found")).toHaveCount(0);
});

test("a word on the talk board says its row and place, also when the tiles are larger (879)", async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => openTalkBoard("core"));
  const board = page.locator("#shared-aac"),
    cells = board.locator(".talk-grid button.talk-cell"),
    settings = board.locator(".aac-settings"),
    where = settings.getByRole("button", { name: "Where is my last word?" });
  /** Counts the words in the first row, as they are on the screen. */
  const across = () => cells.evaluateAll(list => list.filter(n => n.offsetTop === list[0].offsetTop).length);
  await cells.nth(1).focus();
  await page.keyboard.press("w");
  await expect(board.locator(".only-heard[role=status]")).toHaveText(new RegExp("\\. Row 1 of \\d+, place 2 of " + (await across()) + "\\.$"));
  await settings.locator("summary").click();
  await where.click();
  await expect(settings.getByRole("status")).toHaveText("Pick a word first.");
  await cells.nth(1).click();
  await where.click();
  await expect(settings.getByRole("status")).toHaveText(new RegExp("\\. Row 1 of \\d+, place 2 of " + (await across()) + "\\.$"));
  await settings.getByLabel("Larger tiles").check();
  await where.click();
  await expect(settings.getByRole("status")).toHaveText(new RegExp("place 2 of " + (await across()) + "\\.$"));
});

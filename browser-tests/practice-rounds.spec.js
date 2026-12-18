"use strict";
const {test, expect} = require("@playwright/test");

const rooms = ["Shipping dock", "Linen service", "Guest room", "Bus journey", "Dining room", "Checkout counter"];
const readOrder = page => page.evaluate(() => personal.rounds[personal.roundRoom]);

for (const title of rooms) {
  test(title + " supports keyboard recovery, pause, completion and exact replay", async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await page.emulateMedia({reducedMotion: "reduce"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("http://127.0.0.1:8000/");
    await page.evaluate(() => openPersonal("apartment"));
    const control = name => page.getByRole("button", {name, exact: true});
    await control("Practice " + title).click();
    await expect(page.locator(".round-art")).toBeVisible();
    await expect(page.locator(".round-object")).toHaveCount(2);
    await control("Three choices and extra steps").click();
    const order = await readOrder(page);
    await expect(page.locator(".round-object")).toHaveCount(3);
    await expect(page.locator(".round-clue")).toBeEmpty();
    await control("Show a clue").click();
    await expect(page.locator(".round-clue")).toHaveText(order.tasks[0].hint);
    await control("Hide scenery").click();
    await expect(page.locator(".round-art")).toHaveCount(0);
    await control("Larger objects").click();
    await expect(page.locator(".round-large")).toHaveCount(3);
    const first = order.tasks[0];
    await control(first.objects[first.options.find(id => id !== first.target)]).press("Enter");
    await expect(page.locator(".round-feedback")).toContainText("Try another object");
    expect((await readOrder(page)).history).toEqual([]);
    await control(first.objects[first.target]).press("Space");
    await expect(page.locator(".round-instruction")).toBeFocused();
    await control("Undo last object").click();
    expect((await readOrder(page)).history).toEqual([]);
    for (const [index, step] of order.tasks.entries()) {
      await expect(page.locator(".round-instruction")).toHaveText(step.prompt);
      for (let count = 0; count < step.quantity; count++) {
        const object = control(step.objects[step.target]);
        await expect(object).toHaveAttribute("data-scan", "true");
        await object.click();
        if (index === 0 && count === 0) {
          const saved = await readOrder(page);
          await control("Take a break").click();
          await expect(page.locator(".round-object")).toHaveCount(0);
          await control("Resume play").click();
          await control("Back to previous activity").click();
          await control("Practice " + title).click();
          expect(await readOrder(page)).toEqual(saved);
          await expect(control("Hide scenery")).toHaveAttribute("aria-pressed", "true");
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await expect(page.locator(".round-instruction")).toHaveText("Order complete");
    await control("Replay this order").click();
    expect(await readOrder(page)).toEqual(order);
    expect(await page.evaluate(() => personal.wallet)).toEqual(await page.evaluate(() => personalWorld.start().wallet));
    expect(errors).toEqual([]);
  });
}

test("practice instruction uses authored narration without routing private AAC text to it", async ({page}) => {
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => {
    openPersonal("apartment");
    window.roundSpeechRoutes = [];
    practiceAudio.readAuthored = value => window.roundSpeechRoutes.push({route: "authored", value});
    practiceAudio.readText = value => window.roundSpeechRoutes.push({route: "private", value});
  });
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Practice Checkout counter").click();
  const prompt = await page.locator(".round-instruction").textContent();
  await control("Read instruction").click();
  const authored = await page.evaluate(() => window.roundSpeechRoutes);
  expect(authored).toContainEqual({route: "authored", value: prompt + ". Step 1 of 4"});
  await page.evaluate(() => { personalDraft = ["My private message"]; render(); });
  await control("Speak my message").click();
  const routes = await page.evaluate(() => window.roundSpeechRoutes);
  expect(routes).toContainEqual({route: "private", value: "My private message"});
  expect(routes.filter(entry => entry.route === "authored").map(entry => entry.value)).not.toContain("My private message");
});

test("connected practice entrances restore focus and preserve venue progress during voluntary breaks", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("http://127.0.0.1:8000/");
  const control = name => page.getByRole("button", {name, exact: true});
  const venueState = () => page.evaluate(() => ({
    mode, personalRoom, marketRoom, cafeServiceOpen, recRoom,
    marketGame, cafeGame, rec, laundry: personal.laundry, wallet: personal.wallet
  }));
  const entrances = [
    ["market", "Shipping dock"],
    ["market", "Checkout counter"],
    ["laundry", "Linen service"],
    ["bus", "Bus journey"],
    ["restaurant", "Dining room"]
  ];
  for (const [venue, room] of entrances) {
    await page.evaluate(venue => {
      if (venue === "market") openMarketPlay("shift");
      else if (venue === "laundry") openPersonal("laundry");
      else if (venue === "bus") openRecreation("transit");
      else { openCafePlay(); openRestaurantService(); }
    }, venue);
    const before = await venueState();
    const entrance = control("Practice " + room);
    await entrance.press("Enter");
    const initial = await readOrder(page);
    const step = initial.tasks[initial.index];
    await control(step.objects[step.target]).press("Space");
    const progressed = await readOrder(page);
    expect(progressed.history).toHaveLength(1);
    await page.locator("#pause").click();
    await expect(page.locator(".round-object")).toHaveCount(0);
    expect(await page.evaluate(() => isPracticeRoundPaused() && isPracticePaused())).toBe(true);
    await control("Next board control").click();
    await expect(control("Resume play")).toHaveClass(/scan-target/);
    await control("Next board control").click();
    await expect(control("Back to previous activity")).toHaveClass(/scan-target/);
    await control("Activate selected control").click();
    await expect(entrance).toBeFocused();
    expect(await venueState()).toEqual(before);
    expect(await page.evaluate(() => Boolean(isPracticePaused()))).toBe(false);
    await entrance.press("Space");
    await expect(control("Resume play")).toBeVisible();
    expect(await readOrder(page)).toEqual(progressed);
    await control("Resume play").press("Enter");
    await expect(page.locator(".round-instruction")).toBeFocused();
    expect(await readOrder(page)).toEqual(progressed);
    await control("Back to previous activity").press("Enter");
    await expect(entrance).toBeFocused();
    expect(await venueState()).toEqual(before);
  }
});

test("apartment practice rooms retain independent visual settings, pauses and order history", async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => openPersonal("apartment"));
  const control = name => page.getByRole("button", {name, exact: true});
  const shipping = control("Practice Shipping dock");
  const guest = control("Practice Guest room");
  await shipping.press("Enter");
  await control("Three choices and extra steps").press("Space");
  await expect(control("Three choices and extra steps")).toBeFocused();
  await control("Larger objects").press("Space");
  await expect(control("Larger objects")).toBeFocused();
  await expect(control("Larger objects")).toHaveAttribute("aria-pressed", "true");
  await control("Hide scenery").press("Enter");
  await expect(control("Hide scenery")).toBeFocused();
  await expect(control("Hide scenery")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".round-art")).toHaveCount(0);
  const order = await readOrder(page);
  await control(order.tasks[0].objects[order.tasks[0].target]).click();
  const shippingProgress = await readOrder(page);
  await control("Take a break").press("Enter");
  await control("Back to previous activity").press("Space");
  await expect(shipping).toBeFocused();
  await guest.press("Enter");
  await expect(control("Resume play")).toHaveCount(0);
  await expect(control("Larger objects")).toHaveAttribute("aria-pressed", "false");
  await expect(control("Hide scenery")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".round-art")).toBeVisible();
  await expect(page.locator(".round-object")).toHaveCount(2);
  const guestOrder = await readOrder(page);
  await control(guestOrder.tasks[0].objects[guestOrder.tasks[0].target]).click();
  const guestProgress = await readOrder(page);
  await control("Back to previous activity").click();
  await expect(guest).toBeFocused();
  await shipping.press("Enter");
  await expect(control("Resume play")).toBeVisible();
  expect(await readOrder(page)).toEqual(shippingProgress);
  await control("Resume play").press("Enter");
  await expect(page.locator(".round-instruction")).toBeFocused();
  await expect(control("Larger objects")).toHaveAttribute("aria-pressed", "true");
  await expect(control("Hide scenery")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".round-object")).toHaveCount(3);
  await expect(page.locator(".round-art")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await control("Back to previous activity").click();
  await guest.press("Enter");
  expect(await readOrder(page)).toEqual(guestProgress);
  await expect(control("Larger objects")).toHaveAttribute("aria-pressed", "false");
  await expect(control("Hide scenery")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".round-art")).toBeVisible();
});

test("shared communication and help remains available during a break with private speech and round focus recovery", async ({page}) => {
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => {
    guidedReturn = true;
    openPersonal("apartment");
    window.roundSpeechRoutes = [];
    practiceAudio.readAuthored = value => window.roundSpeechRoutes.push({route: "authored", value});
    practiceAudio.readText = value => window.roundSpeechRoutes.push({route: "private", value});
  });
  const control = name => page.getByRole("button", {name, exact: true});
  const shared = page.locator("#shared-aac");
  const sharedControl = name => shared.getByRole("button", {name, exact: true});
  await control("Practice Checkout counter").press("Enter");
  const order = await readOrder(page);
  await control("Communication and help").press("Space");
  await expect(shared.getByRole("heading", {name: "Communication tools"})).toBeFocused();
  await sharedControl("help").click();
  await sharedControl("no").click();
  await expect(shared.locator(".world-message")).toHaveText("help no");
  await sharedControl("Request a break").press("Enter");
  await expect(shared).toBeVisible();
  await expect(shared.getByRole("heading", {name: "Communication tools"})).toBeFocused();
  await expect(control("Resume play")).toBeVisible();
  await expect(page.locator(".round-object")).toHaveCount(0);
  expect(await readOrder(page)).toEqual(order);
  await expect(sharedControl("Speak shared message")).toHaveAttribute("data-scan", "true");
  await sharedControl("Speak shared message").click();
  const routes = await page.evaluate(() => window.roundSpeechRoutes);
  expect(routes).toContainEqual({route: "private", value: "help no"});
  expect(routes.filter(entry => entry.route === "authored").map(entry => entry.value)).not.toContain("help no");
  await sharedControl("Close communication tools").press("Enter");
  await expect(shared).toBeHidden();
  await expect(control("Communication and help")).toBeFocused();
  await control("Communication and help").press("Enter");
  await expect(shared.locator(".world-message")).toHaveText("help no");
  await sharedControl("Close communication tools").click();
  await control("Resume play").press("Enter");
  await expect(page.locator(".round-instruction")).toBeFocused();
  expect(await readOrder(page)).toEqual(order);
  await control("Communication and help").press("Enter");
  await sharedControl("Clear shared message").click();
  await expect(shared.locator(".world-message")).toHaveText("Your message is empty.");
  expect(await readOrder(page)).toEqual(order);
});

test("clues survive redraws and breaks; confirmed restart and skip do not complete or alter other orders", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => openPersonal("apartment"));
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Practice Guest room").click();
  const other = await readOrder(page);
  await control("Back to previous activity").click();
  await control("Practice Shipping dock").click();
  await control("Three choices and extra steps").click();
  const initial = await readOrder(page);
  await control("Show a clue").press("Enter");
  await expect(control("Hide clue")).toBeFocused();
  await expect(page.locator(".round-clue")).toHaveText(initial.tasks[0].hint);
  await control("Larger objects").click();
  await expect(page.locator(".round-clue")).toHaveText(initial.tasks[0].hint);
  await control("Take a break").click();
  await control("Resume play").click();
  await expect(page.locator(".round-clue")).toHaveText(initial.tasks[0].hint);
  await control("Hide clue").press("Space");
  await expect(page.locator(".round-clue")).toBeEmpty();
  await expect(control("Show a clue")).toBeFocused();
  await control(initial.tasks[0].objects[initial.tasks[0].target]).click();
  const progressed = await readOrder(page);
  expect(progressed.history).toHaveLength(1);
  await control("Restart this order").press("Enter");
  await expect(control("Keep current order")).toBeFocused();
  expect(await readOrder(page)).toEqual(progressed);
  await control("Keep current order").press("Enter");
  await expect(control("Restart this order")).toBeFocused();
  expect(await readOrder(page)).toEqual(progressed);
  await control("Restart this order").click();
  await control("Confirm restart").press("Enter");
  await expect(page.locator(".round-instruction")).toBeFocused();
  expect(await readOrder(page)).toEqual(initial);
  await control("Show a clue").click();
  await control("Skip this order").press("Enter");
  await expect(control("Keep current order")).toBeFocused();
  await control("Confirm skip").press("Enter");
  const skipped = await readOrder(page);
  expect(skipped.seed).not.toEqual(initial.seed);
  expect(skipped.extended).toBe(true);
  expect(skipped.history).toEqual([]);
  expect(skipped.index).toBe(0);
  await expect(page.locator(".round-clue")).toBeEmpty();
  await expect(control("Larger objects")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".round-instruction")).not.toHaveText("Order complete");
  await control("Back to previous activity").click();
  await control("Practice Guest room").click();
  expect(await readOrder(page)).toEqual(other);
  expect(await page.evaluate(() => personal.wallet)).toEqual(await page.evaluate(() => personalWorld.start().wallet));
});

test("illustrated discovery keeps a voluntary plan and progress separate across all six rooms", async ({page}) => {
  await page.setViewportSize({width: 320, height: 780});
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => openPersonal("apartment"));
  const control = name => page.getByRole("button", {name, exact: true});
  const discovery = page.getByRole("region", {name: "Practice rooms"});
  await expect(discovery.locator("[data-round-entrance]")).toHaveCount(6);
  await expect(discovery.locator(".round-cue")).toHaveCount(6);
  await expect(discovery.locator(".round-room-status")).toHaveText(Array(6).fill("Not started"));
  await control("Edit practice plan").press("Enter");
  await control("Plan Shipping dock").press("Space");
  await expect(control("Plan Shipping dock")).toBeFocused();
  await control("Plan Dining room").click();
  await expect(discovery.locator(".round-plan-summary")).toHaveText("My plan: Shipping dock · Dining room");
  expect(await page.evaluate(() => Object.keys(personal.rounds || {}))).toEqual([]);
  await control("Edit practice plan").click();
  await expect(control("Plan Shipping dock")).toHaveCount(0);
  for (const title of rooms) {
    await control("Practice " + title).press("Enter");
    const order = await readOrder(page);
    const choices = page.locator(".round-object");
    await expect(choices.locator(".round-cue")).toHaveCount(order.tasks[0].options.length);
    await expect(page.locator(".round-instruction-card .round-instruction")).toHaveText(order.tasks[0].prompt);
    await expect(page.locator(".round-instruction-card .round-progress")).toContainText("Step 1 of ");
    await control("Next board control").click();
    await expect(choices.first()).toHaveClass(/scan-target/);
    await control("Hide object pictures").press("Space");
    await expect(control("Hide object pictures")).toBeFocused();
    await expect(choices.locator(".round-cue")).toHaveCount(0);
    for (const id of order.tasks[0].options) await expect(control(order.tasks[0].objects[id])).toBeVisible();
    expect(await readOrder(page)).toEqual(order);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await control("Back to previous activity").click();
    await expect(control("Practice " + title)).toBeFocused();
    await expect(control("Practice " + title).locator(".round-room-status")).toContainText("Step 1 of");
  }
  await control("Edit practice plan").click();
  await expect(control("Plan Shipping dock")).toHaveAttribute("aria-pressed", "true");
  await expect(control("Plan Dining room")).toHaveAttribute("aria-pressed", "true");
  await control("Clear practice plan").press("Enter");
  await expect(discovery.locator(".round-plan-summary")).toHaveText("No practice plan selected.");
  expect(await page.evaluate(() => Object.keys(personal.rounds).length)).toBe(6);
  await control("Practice Shipping dock").click();
  await expect(control("Hide object pictures")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".round-object .round-cue")).toHaveCount(0);
});

test("order-change confirmation scans only cancellation and confirmation, then restores choice scanning", async ({page}) => {
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => openPersonal("apartment"));
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Practice Checkout counter").click();
  const order = await readOrder(page);
  await control("Next board control").click();
  await expect(page.locator(".round-object").first()).toHaveClass(/scan-target/);
  await control("Skip this order").press("Enter");
  await expect(control("Keep current order")).toBeFocused();
  await control("Next board control").click();
  await expect(control("Keep current order")).toHaveClass(/scan-target/);
  await control("Next board control").click();
  await expect(control("Confirm skip")).toHaveClass(/scan-target/);
  await control("Next board control").click();
  await expect(control("Keep current order")).toHaveClass(/scan-target/);
  await control("Activate selected control").click();
  await expect(control("Skip this order")).toBeFocused();
  expect(await readOrder(page)).toEqual(order);
  await control("Next board control").click();
  await expect(page.locator(".round-object").first()).toHaveClass(/scan-target/);
});

test("rehearsal goals and cross-room plan status are voluntary and survive breaks and skipping", async ({page}) => {
  await page.setViewportSize({width: 320, height: 780});
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => openPersonal("apartment"));
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Edit practice plan").click();
  await control("Plan Shipping dock").click();
  await control("Plan Dining room").click();
  const plan = page.getByRole("list", {name: "Planned room progress"});
  await expect(plan.locator("li")).toHaveCount(2);
  await expect(plan.locator("li").first()).toContainText("Not started");
  await control("Practice Shipping dock").click();
  const original = await readOrder(page);
  await control("Choose rehearsal goal").press("Enter");
  await expect(control("Keep current goal")).toBeFocused();
  await control("Match bin labels").press("Space");
  await expect(control("Choose rehearsal goal")).toBeFocused();
  await expect(page.locator(".round-goal-description")).toHaveText("My goal: Match bin labels");
  expect(await readOrder(page)).toEqual(original);
  await control("Choose rehearsal goal").click();
  await control("Keep current goal").press("Escape");
  await expect(control("Choose rehearsal goal")).toBeFocused();
  await control("Take a break").click();
  await control("Back to previous activity").click();
  await expect(plan.locator("li").first()).toContainText("On a break");
  await expect(plan.locator("li").first()).toContainText("My goal: Match bin labels");
  await expect(plan.locator("li").last()).toContainText("Not started");
  await control("Practice Dining room").click();
  await expect(page.locator(".round-goal-description")).toBeHidden();
  await control("Choose rehearsal goal").click();
  await control("Set a table").click();
  await expect(page.locator(".round-goal-description")).toHaveText("My goal: Set a table");
  await control("Back to previous activity").click();
  await expect(plan.locator("li").last()).toContainText("My goal: Set a table");
  await control("Practice Shipping dock").click();
  await control("Resume play").click();
  await expect(page.locator(".round-goal-description")).toHaveText("My goal: Match bin labels");
  expect(await readOrder(page)).toEqual(original);
  await control("Skip this order").click();
  await control("Confirm skip").press("Enter");
  expect((await readOrder(page)).seed).not.toEqual(original.seed);
  await expect(page.locator(".round-goal-description")).toHaveText("My goal: Match bin labels");
  await control("Choose rehearsal goal").click();
  await control("No rehearsal goal").press("Enter");
  await expect(page.locator(".round-goal-description")).toBeHidden();
  await control("Back to previous activity").click();
  await expect(plan.locator("li").first()).not.toContainText("My goal:");
  await expect(plan.locator("li").last()).toContainText("My goal: Set a table");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("optional illustrated action review supports private-safe narration, retry and exact undo", async ({page}) => {
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => {
    openPersonal("apartment");
    window.reviewSpeech = [];
    practiceAudio.readAuthored = value => window.reviewSpeech.push(value);
  });
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Practice Shipping dock").click();
  await control("Three choices and extra steps").click();
  const initial = await readOrder(page);
  const step = initial.tasks[0];
  await control(step.objects[step.options.find(id => id !== step.target)]).click();
  const retry = await readOrder(page);
  expect(retry.history).toEqual([]);
  await control("Try again").press("Enter");
  await expect(page.locator(".round-object").first()).toBeFocused();
  expect(await readOrder(page)).toEqual(retry);
  await control(step.objects[step.target]).click();
  await control(step.objects[step.target]).click();
  const progressed = await readOrder(page);
  expect(progressed.history).toHaveLength(2);
  await control("Review my actions").press("Enter");
  const review = page.getByRole("region", {name: "Successful action review"});
  await expect(review.getByRole("heading", {name: "Review my actions"})).toBeFocused();
  await expect(review.locator("li")).toHaveCount(2);
  await expect(review.locator(".round-review-cue")).toHaveCount(2);
  await expect(review.locator("li").first()).toContainText("1 of " + step.quantity);
  await expect(review.locator("li").last()).toContainText("2 of " + step.quantity);
  await control("Read action review").click();
  expect(await page.evaluate(() => window.reviewSpeech)).toContain(step.objects[step.target] + " · 1 of " + step.quantity + ". " + step.objects[step.target] + " · 2 of " + step.quantity);
  await control("Close action review").press("Escape");
  await expect(control("Review my actions")).toBeFocused();
  expect(await readOrder(page)).toEqual(progressed);
  await control("Hide object pictures").click();
  await control("Review my actions").click();
  await expect(review.locator(".round-review-cue")).toHaveCount(0);
  await control("Undo from review").press("Enter");
  await expect(control("Review my actions")).toBeFocused();
  const undone = await readOrder(page);
  expect(undone.history).toHaveLength(1);
  expect(undone.index).toBe(0);
  expect(undone.count).toBe(1);
  await control("Review my actions").click();
  await expect(review.locator("li")).toHaveCount(1);
  await control("Undo from review").press("Enter");
  await expect(page.locator(".round-instruction")).toBeFocused();
  expect((await readOrder(page)).history).toEqual([]);
  expect((await readOrder(page)).count).toBe(0);
});

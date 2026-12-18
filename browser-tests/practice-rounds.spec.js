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

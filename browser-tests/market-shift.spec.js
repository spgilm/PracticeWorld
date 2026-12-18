const {test, expect} = require("@playwright/test");
const market = require("../src/market-play.js");

test("employee practice connects delivery, shelf picking and a complete cash transaction", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("http://127.0.0.1:8000/");
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Go grocery shopping").click();
  await control("Practice as a store employee").click();
  await expect(page.getByRole("heading", {name: "Supermarket employee practice"})).toBeVisible();
  await control("Bills and coins practice").click();
  await expect(control("Bills and coins practice")).toHaveAttribute("aria-pressed", "true");
  await control("Select Bread (2)").click();
  await control("Place in Drinks").click();
  await expect(page.getByText("Selected: Bread", {exact: true})).toBeVisible();
  await control("Show task hint").click();
  await expect(page.getByText("Look for the Bakery shelf.", {exact: true})).toBeVisible();
  await control("Place in Bakery").focus();
  await page.keyboard.press("Enter");
  await control("Serve next customer").click();
  await control("Pick Bread (1)").click();
  await control("Bring order to checkout").click();
  await expect(control("Accept customer payment")).toBeDisabled();
  await control("Scan Bread (1)").click();
  await control("Accept customer payment").click();
  await expect(page.getByText("Order total: $2.25", {exact: true})).toBeVisible();
  const paidText = await page.getByText(/^Customer pays: /).textContent();
  let remaining = Math.round(Number(paidText.split("$")[1]) * 100) - 225;
  await control("Give customer change").click();
  await expect(page.locator("#screen .employee-practice .reply")).toHaveText("Check the change. You can adjust it or ask for a hint.");
  await control("Take a break").click();
  await control("Keep playing").click();
  for (const denomination of market.changeDenominations) {
    const label = denomination >= 100 ? "$" + (denomination / 100).toFixed(2) + " bill" : denomination + "¢ coin";
    while (remaining >= denomination) {
      await control("Add " + label).click();
      remaining -= denomination;
    }
  }
  expect(remaining).toBe(0);
  await control("Give customer change").click();
  await expect(page.getByRole("heading", {name: "Customer served"})).toBeVisible();
  await control("Return to shopping").click();
  await expect(page.getByText("Town wallet: $20 · Basket: $0", {exact: true})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("leaving or canceling a customer order preserves the available inventory", async ({page}) => {
  await page.setViewportSize({width: 320, height: 900});
  await page.goto("http://127.0.0.1:8000/");
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Go grocery shopping").click();
  await control("Practice as a store employee").click();
  await control("Select Water (2)").click();
  await control("Place in Drinks").click();
  await control("Serve next customer").click();
  await control("Pick Water (1)").click();
  await control("Return to shopping").click();
  await control("Practice as a store employee").click();
  await expect(control("Return Water (1)")).toBeVisible();
  await control("Cancel customer order").click();
  await expect(page.getByText("Water × 1", {exact: true})).toBeVisible();
  await control("Serve next customer").click();
  await expect(control("Pick Water (1)")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

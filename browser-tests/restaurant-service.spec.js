const {test, expect} = require("@playwright/test");

const labels = {bread: "Bread", cheese: "Cheese", lettuce: "Lettuce", tomato: "Tomato", cucumber: "Cucumber", water: "Water", tea: "Tea", juice: "Juice"};

async function openRestaurant(page) {
  await page.goto("http://127.0.0.1:8000/");
  await page.getByRole("button", {name: "Make a café snack", exact: true}).click();
  await page.getByRole("button", {name: "Add Bread", exact: true}).click();
  await page.getByRole("button", {name: "Practice restaurant service", exact: true}).click();
}

test("table service supports clarification, correction and delivery without replacing a snack", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.emulateMedia({reducedMotion: "reduce"});
  await openRestaurant(page);
  const control = name => page.getByRole("button", {name, exact: true});
  const feedback = page.locator("#screen .restaurant-service .reply");
  await control("Table service practice").click();
  await expect(control("Table service practice")).toHaveAttribute("aria-pressed", "true");
  await control("Welcome next customer").click();
  // Read the generated ticket only; every state transition uses visible controls.
  const ticket = await page.evaluate(() => cafeGame.service.ticket);
  await expect(page.getByText("Deliver to table " + ticket.table, {exact: true})).toBeVisible();
  await control("Ask customer to repeat order").click();
  await expect(feedback).toContainText(ticket.customer + ":");
  await control("Accept order").click();
  const wrong = Object.keys(labels).find(id => ["bread", "cheese", "lettuce", "tomato", "cucumber"].includes(id) && id !== ticket.layers[0]);
  await control("Add " + labels[wrong]).focus();
  await page.keyboard.press("Enter");
  await control("Show order hint").click();
  await expect(page.locator("#screen .restaurant-service .optional-guidance[role=status]")).toContainText("Layer 1 should be");
  await control("Review order").click();
  await control("Serve customer").click();
  await expect(feedback).toContainText("does not match");
  await control("Edit order").click();
  await control("Clear preparation").click();
  for (const id of ticket.layers) await control("Add " + labels[id]).click();
  if (ticket.drink) await control("Choose " + labels[ticket.drink]).click();
  await control("Review order").click();
  await control("Serve customer").click();
  await expect(page.getByRole("heading", {name: "Choose customer table"})).toBeVisible();
  await control("Deliver to table " + (ticket.table % 4 + 1)).click();
  await expect(feedback).toContainText("different table");
  await control("Deliver to table " + ticket.table).click();
  await expect(feedback).toContainText("received the requested order");
  await expect(page.getByRole("heading", {name: "Orders served"})).toBeVisible();
  await control("Return to free play").click();
  await expect(page.getByText("On your plate: bread", {exact: true})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("restaurant pause and cancellation preserve personal free play", async ({page}) => {
  await page.setViewportSize({width: 320, height: 900});
  await openRestaurant(page);
  const control = name => page.getByRole("button", {name, exact: true});
  await control("Welcome next customer").click();
  await control("Accept order").click();
  await control("Add Bread").click();
  await control("Take a break").click();
  await control("Keep playing").click();
  await expect(page.getByRole("heading", {name: "Your preparation"})).toBeVisible();
  await control("Set order aside").click();
  await expect(control("Welcome next customer")).toBeVisible();
  await control("Return to free play").click();
  await expect(page.getByText("On your plate: bread", {exact: true})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

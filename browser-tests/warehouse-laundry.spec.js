const {test, expect} = require("@playwright/test");

test("warehouse shipment supports packing, unpacking and validated dispatch", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => openMarketPlay("shift"));
  const button = name => page.getByRole("button", {name, exact: true});
  const products = await page.evaluate(() => marketPlay.goods.map(([id, label]) => [id, label, marketPlay.shiftSections[id]]));
  const shelves = {bakery:"Bakery", chilled:"Chilled foods", produce:"Produce", drinks:"Drinks"};
  for (const [,label,section] of products) {
    await button("Select " + label + " (2)").click();
    await button("Place in " + shelves[section]).click();
  }
  await button("Prepare warehouse shipment").click();
  const order = await page.evaluate(() => marketGame.shift.order);
  for (const id of order) {
    const label = products.find(item => item[0] === id)[1];
    await button("Pick " + label + " (1)").click();
  }
  await button("Bring order to packing station").click();
  await expect(button("Dispatch shipment")).toBeDisabled();
  await button("Show task hint").click();
  await expect(page.locator(".employee-practice .optional-guidance[role=status]")).toContainText("Pack each remaining product");
  for (const id of order) {
    const label = products.find(item => item[0] === id)[1];
    await button("Pack " + label + " (1)").click();
  }
  const label = products.find(item => item[0] === order[0])[1];
  await button("Unpack " + label + " (1)").click();
  await expect(button("Dispatch shipment")).toBeDisabled();
  await button("Pack " + label + " (1)").click();
  await button("Dispatch shipment").click();
  await expect(page.getByRole("heading",{name:"Shipment dispatched"})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("laundry completes a seeded basket through native controls", async ({page}) => {
  await page.setViewportSize({width: 320, height: 900});
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(() => openPersonal("apartment"));
  const button = name => page.getByRole("button", {name, exact: true});
  await button("Practice laundry").click();
  const items = await page.evaluate(() => personalWorld.laundryItems.filter(item => personal.laundry.basket.includes(item[0])));
  for (const [,label,,group] of items) {
    await button("Select " + label + " — " + group).click();
    await button("Sort into " + group).click();
  }
  for (const group of new Set(items.map(item => item[3]))) {
    await button("Load " + group).click();
    await button("Start simulated wash").click();
    await expect(page.locator(".personal-scene .reply")).toContainText("Match the setting");
    await button("Setting: " + group).click();
    await button("Start simulated wash").click();
    await button("Dry simulated load").click();
    for (const [,label,,category] of items) if (category === group) await button("Fold " + label).click();
  }
  await expect(button("New mixed basket")).toBeVisible();
  await expect(page.getByText("Folded garments: " + items.length,{exact:true})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

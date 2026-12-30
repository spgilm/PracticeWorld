/** The town page layout and the staff residence map. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
/** The parts of the town page, from top to bottom. */
const order=page=>page.locator(".world-panel>.explore-section").evaluateAll(list=>list.map(s=>[...s.classList].find(c=>c!=="explore-section")));

test("the town page reads top to bottom in clear sections",async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto(url);
  await page.evaluate(()=>openTownWalk());
  expect(await order(page)).toEqual(["explore-hero","explore-do","explore-go","explore-mine"]);
  await expect(page.locator(".explore-hero").getByRole("button",{name:"Talk to Jordan",exact:true})).toBeVisible();
  const tiles=page.locator(".explore-map .map-tile");
  await expect(tiles.nth(0)).toHaveAttribute("data-place","home");
  await expect(tiles.nth(1)).toHaveAttribute("data-place","street");
  await expect(page.locator('.map-tile[data-place="store"]')).toContainText("Go through Town square first.");
  await expect(page.locator(".explore-mine").getByText("Town wallet: $20")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);

  await press(page,"Explore on foot");
  expect(await order(page)).toEqual(["explore-hero","explore-walk","explore-do","explore-go","explore-mine"]);
  await expect(page.locator(".explore-walk .walk-pad button")).toHaveCount(5);
  await expect(page.locator(".explore-walk .room-objects .room-object-row").first()).toBeVisible();
  await press(page,"Move north");
  await expect(page.getByText("Avatar position: column 1, row 4.")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);

  await press(page,"Go to Town square");
  await expect(page.locator(".explore-do .explore-place-grid").getByRole("button",{name:"Walkable downtown"})).toBeVisible();
});

/** The staff tile starts loading townWalk. A click can finish before the room is drawn. */
async function openResidence(page){
  await page.goto(url);
  await press(page,"For staff and supporters");
  const residence=page.getByRole("button",{name:"Explore the staff residence"});
  await page.getByText("See more",{exact:true}).click();
  if(!(await residence.isVisible()))await page.locator("summary",{hasText:"Staff training"}).click();
  await residence.click();
}

/** Read the exact section order once this room and its map are actually visible. */
async function checkResidence(page){
  await expect(page.locator("#screen-title")).toHaveText("Staff residence · Explore");
  await expect(page.getByRole("heading",{name:"Go somewhere"})).toBeVisible();
  expect(await order(page)).toEqual(["explore-hero","explore-go"]);
  await expect(page.locator(".explore-go .explore-map .map-tile").first()).toBeVisible();
}

test("the staff residence keeps the hero and the map",async({page})=>{
  await openResidence(page);
  await checkResidence(page);
});

test.describe("a slow first visit to the residence",()=>{
  test.use({serviceWorkers:"block"});
  test("the staff map arrives after the town files, with no second tap",async({page})=>{
    const files=["src/bundles/townWalk.js",...require("../src/loader.js").lazy.townWalk];
    let release;
    const ready=new Promise(resolve=>{ release=resolve; });
    await page.route(url=>files.some(file=>url.pathname.endsWith("/"+file)),async route=>{
      await ready;
      await route.continue();
    });
    try{
      await openResidence(page);
      await expect(page.locator(".loading-note")).toBeVisible();
      expect(await order(page)).toEqual([]);
    }finally{ release(); }
    await checkResidence(page);
    await expect(page.locator(".loading-note")).toHaveCount(0);
  });
});

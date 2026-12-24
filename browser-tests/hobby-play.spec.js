/** Fishing, mini golf and bowling: played by touching the picture, or with buttons by keyboard. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},contextOptions:{reducedMotion:"reduce"}});
const url="http://127.0.0.1:8000/";
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();
const key=async(page,button)=>{ await button.focus(); await page.keyboard.press("Enter"); };
/** The message under the picture. */
const said=d=>d.locator(".hobby-say");
/** Taps a place in the picture, given in the picture's own units. */
const tap=async(dialog,x,y)=>{
  const svg=dialog.locator(".hobby-stage>svg"), box=await svg.boundingBox(), [vx,vy,w,h]=(await svg.getAttribute("viewBox")).split(" ").map(Number);
  await svg.click({position:{x:(x-vx)*box.width/w,y:(y-vy)*box.height/h}});
};
const start=async(page,name,title)=>{ await page.goto(url); await page.evaluate(f=>window[f](),name); const d=page.getByRole("dialog",{name:title}); await expect(d.locator(".hobby-stage>svg")).toBeVisible(); return d; };

test("golf: tap the flag, go on to the next hole, and find it done after a reload",async({page})=>{
  let d=await start(page,"openMiniGolf","Miniature golf");
  // The buttons for keyboards and switches stay folded for a finger.
  await expect(d.getByRole("button",{name:"Hit the ball"})).toBeHidden();
  await tap(d,210,250); await expect(said(d)).toHaveText(/The ball is close to the flag\. 1 hit\./);
  await tap(d,210,92); await expect(said(d)).toHaveText("In the hole! 2 hits.");
  await press(d,"Next hole"); await expect(d.getByRole("heading",{name:"Hole 2: Around the corner"})).toBeFocused();
  await tap(d,122,104); await tap(d,318,102); await expect(said(d)).toHaveText("In the hole! 2 hits.");
  await press(d,/^Hole 5/); await tap(d,116,88); await expect(said(d)).toContainText("Splash!");
  await press(d,"Show me one way"); await expect(said(d)).toHaveText("Tap the yellow ring.");
  d=await start(page,"openMiniGolf","Miniature golf");
  await expect(d.getByRole("button",{name:"Hole 2: Around the corner, done"})).toBeVisible();
});
test("golf: a hint asked for while the ball rolls comes when it stops",async({browser})=>{
  const page=await (await browser.newContext({viewport:{width:390,height:844},reducedMotion:"no-preference"})).newPage();
  const d=await start(page,"openMiniGolf","Miniature golf");
  await expect(said(d)).toHaveText("Tap where you want the ball to go.");
  await tap(d,210,200); await press(d,"Show me one way"); await expect(said(d)).toHaveText("Tap the yellow ring.");
  await page.context().close();
});
test("golf with only a keyboard",async({page})=>{
  await page.goto(url); await page.evaluate(()=>mainPages.show("hobbies"));
  await key(page,page.locator('#screen [data-tile="golf"]'));
  const d=page.getByRole("dialog",{name:"Miniature golf"}), hit=d.getByRole("button",{name:"Hit the ball"});
  await expect(hit).toBeVisible();
  await key(page,d.getByRole("button",{name:"Turn left"})); await expect(said(d)).toHaveText("Turn left.");
  await key(page,d.getByRole("button",{name:"Aim at the flag"}));
  await key(page,hit); await expect(said(d)).toContainText("1 hit");
  await key(page,d.getByRole("button",{name:"Strong",exact:true})); await key(page,hit);
  await expect(d.getByRole("button",{name:"Next hole"})).toBeFocused();
});
test("bowling: tap the pins, two rolls make a turn, and Morgan takes one too",async({page})=>{
  const d=await start(page,"openBowling","Go bowling"), pins=d.locator("[data-pin]");
  await expect(pins).toHaveCount(10);
  await press(d,"Me and Morgan");
  await d.locator('[data-pin="9"]').click();
  await expect(said(d)).toContainText("You can roll one more time.");
  const left=await pins.count(); expect(left).toBeLessThan(10); expect(left).toBeGreaterThan(0);
  await expect(d.getByText("One more roll. Tap a pin that is still up.")).toBeVisible();
  await pins.last().click();
  await expect(d.getByRole("button",{name:"Watch Morgan roll"})).toBeFocused();
  await expect(said(d)).toContainText("Morgan: “");
  await press(d,"Watch Morgan roll"); await expect(said(d)).toHaveText(/^Morgan knocked down \d+ pins?\.$/);
  await expect(d.getByRole("heading",{name:"Your turn: 2 of 5"})).toBeFocused();
  await press(d,"“Nice roll!”"); await expect(said(d)).toHaveText("Morgan: “Thanks! Your turn.”");
  await expect(d.getByRole("row",{name:/^You \d/})).toBeVisible(); await expect(pins).toHaveCount(10);
});
test("bowling: a whole game with buttons, then play again",async({page})=>{
  const d=await start(page,"openBowling","Go bowling");
  await d.getByText("Play with buttons",{exact:true}).click();
  for(let i=0;i<12&&await d.getByRole("button",{name:"Aim for me"}).isVisible();i++){ await press(d,"Aim for me"); await page.waitForTimeout(40); }
  await expect(d.getByRole("heading",{name:"That’s the game"})).toBeVisible();
  await press(d,"Play again"); await expect(d.getByRole("heading",{name:"Your turn: 1 of 5"})).toBeFocused();
});
test("fishing: tap the water, pull it in, let it go, and meet everyone over time",async({page})=>{
  const d=await start(page,"openFishing","Lakeside fishing");
  await tap(d,470,280); await expect(said(d)).toHaveText("Something is on the line! Pull it in when you are ready.");
  await tap(d,470,280); await expect(said(d)).toContainText("You caught a");
  await press(d,"Let it go"); await expect(said(d)).toContainText("swims away.");
  await expect(d.locator(".fish-book summary")).toHaveText("Fish you have met: 1 of 8");
  // With the buttons: the places have names.
  await d.getByText("Play with buttons",{exact:true}).click();
  await press(d,"In the quiet corner"); await press(d,"Pull it in"); await press(d,"Put it in the bucket");
  await expect(d.locator(".fish-book summary")).toHaveText("Fish you have met: 2 of 8");
  await page.keyboard.press("Escape"); await expect(d).toHaveCount(0);
});
test("fishing with only a keyboard keeps its place from cast to catch",async({page})=>{
  await page.goto(url); await page.evaluate(()=>mainPages.show("hobbies")); await key(page,page.locator('#screen [data-tile="fishing"]'));
  const d=page.getByRole("dialog",{name:"Lakeside fishing"});
  await key(page,d.getByRole("button",{name:"By the boat"})); await expect(d.getByRole("button",{name:"Pull it in"})).toBeFocused();
  await page.keyboard.press("Enter"); await expect(d.getByRole("button",{name:"Let it go"})).toBeFocused();
  await page.keyboard.press("Enter"); await expect(d.getByRole("heading",{name:"Where will you cast?"})).toBeFocused();
});
test("the lake fills its place, and nobody is cut off at the edge",async({page})=>{
  for(const width of [320,600,1280]){
    await page.setViewportSize({width,height:844}); const d=await start(page,"openFishing","Lakeside fishing");
    const [svg,stage,person]=await d.evaluate(n=>[".hobby-stage>svg",".hobby-stage",".hobby-stage .scene-person"].map(q=>{ const r=n.querySelector(q).getBoundingClientRect(); return {left:r.left,right:r.right,width:r.width}; }));
    expect(Math.abs(svg.width-stage.width),"width "+width).toBeLessThan(2); expect(person.left,"angler "+width).toBeGreaterThanOrEqual(svg.left);
  }
});
test("with motion, the fish takes its time and the ball rolls",async({browser})=>{
  const page=await (await browser.newContext({viewport:{width:1280,height:800},reducedMotion:"no-preference"})).newPage();
  let d=await start(page,"openFishing","Lakeside fishing");
  await tap(d,560,300); await expect(said(d)).toHaveText("Your line is in the water. Wait and see.");
  await press(d,"Bring the line back"); await expect(said(d)).toContainText("No fish this time.");
  await tap(d,560,300); await expect(d.getByRole("button",{name:"Pull it in"})).toBeVisible();
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openMiniGolf()); d=page.getByRole("dialog",{name:"Miniature golf"});
  await tap(d,210,92); await expect(said(d)).toHaveText("In the hole with one hit! That is a hole in one.");
  await page.context().close();
});
for(const width of [320,768,1280]) test("the picture and what to do next fit at "+width,async({page})=>{
  await page.setViewportSize({width,height:800});
  for(const [open,title] of [["openFishing","Lakeside fishing"],["openMiniGolf","Miniature golf"],["openBowling","Go bowling"]]){
    const d=await start(page,open,title);
    expect(await d.evaluate(n=>n.scrollWidth<=n.clientWidth+1),open).toBe(true);
    await expect(d.locator(".hobby-stage>svg"),open).toBeInViewport({ratio:0.95});
  }
});
test("search lists each hobby once, and opens it",async({page})=>{
  await page.goto(url); await press(page,"Find something");
  const find=page.getByRole("dialog",{name:"Find something"}), box=find.getByRole("searchbox");
  for(const [word,title] of [["bowling","Go bowling"],["fishing","Lakeside fishing"],["golf","Miniature golf"],["photography","Photography walk"],["my pet","My pet"]]){ await box.fill(word); await expect(find.locator('[data-find^="tile:"]').filter({hasText:title})).toHaveCount(1); await expect(find.locator('[data-find^="go:"],[data-find^="hobby:"]').filter({hasText:title})).toHaveCount(0); }
  await box.fill("golf"); await find.locator('[data-find="tile:golf"]').click(); await expect(page.getByRole("dialog",{name:"Miniature golf"})).toBeVisible();
});

test("photography: touch a frame, respect a refusal, and keep a permitted portrait",async({page})=>{
  const d=await start(page,"openPhotographyWalk","Photography walk");
  await press(d,"Town square"); await tap(d,360,180);
  await press(d,"May I take your picture?"); await expect(said(d)).toContainText("No, thank you");
  await expect(d.getByRole("button",{name:"Keep photo"})).toHaveCount(0);
  await tap(d,100,180); await press(d,"Keep photo");
  await press(d,"Garden"); await tap(d,360,180); await press(d,"May I take your picture?"); await press(d,"Keep photo");
  await page.reload();
  await page.evaluate(()=>openPhotoAlbum());
  const album=page.getByRole("dialog",{name:"Photo album"});
  await expect(album.locator(".album-framed")).toHaveCount(2);
  await expect(album.locator("figcaption").filter({hasText:"Mei at Garden"})).toBeVisible();
  await album.getByRole("button",{name:/Remove photo: Mei/}).click();
  await expect(album.locator(".album-framed")).toHaveCount(1);
});
test("a photograph can be taken using buttons alone",async({page})=>{
  await page.goto(url); await page.evaluate(()=>mainPages.show("hobbies"));
  await page.locator("#screen .page-more>summary").click();
  await key(page,page.locator('#screen [data-tile="photo"]'));
  const d=page.getByRole("dialog",{name:"Photography walk"});
  await key(page,d.getByRole("button",{name:"Center view"}));
  await expect(d.getByRole("button",{name:"May I take your picture?"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(d.getByRole("button",{name:"Keep photo"})).toBeFocused();
  await page.keyboard.press("Enter"); await expect(said(d)).toContainText("Kept in your photo album");
});
test("My pet: touch a pet and tools, let it rest and keep a companion on reload",async({page})=>{
  const d=await start(page,"openMyPet","My pet");
  await press(d,"Choose rabbit");
  await d.locator('[data-pet-tool="pet"]').click();
  await expect(said(d)).toContainText("gently pet");
  await d.locator('[data-pet-tool="brush"]').click();
  await expect(d.getByRole("button",{name:"Invite my pet back"})).toHaveCount(0);
  await d.locator('[data-pet-tool="play"]').click();
  await expect(said(d)).toContainText("walks to its bed");
  await d.locator('[data-pet-tool="play"]').click();
  await expect(said(d)).toContainText("taking some space");
  await press(d,"Invite my pet back");
  await d.getByLabel("Bring my pet on outings to the park and town").check();
  await page.reload();
  await page.evaluate(()=>openMyPet());
  await expect(page.getByRole("dialog",{name:"My pet"}).locator(".hobby-stage .scene-pet")).toHaveAttribute("data-pet","rabbit");
  await expect(page.getByLabel("Bring my pet on outings to the park and town")).toBeChecked();
});
test("My pet: tap one in the picture to choose it, and it lies in its bed, not behind it",async({page})=>{
  const d=await start(page,"openMyPet","My pet"), stage=d.locator(".hobby-stage");
  await stage.locator('.scene-pet[data-pet="dog"]').click();
  await expect(said(d)).toHaveText("Your dog is here with you.");
  await expect(stage.locator(".scene-pet")).toHaveAttribute("data-pet","dog");
  await stage.locator('[data-pet-tool="rest"]').click();
  await expect(said(d)).toHaveText("Your pet is resting.");
  // What comes later in the picture is drawn on top.
  expect(await stage.evaluate(n=>!!(n.querySelector('[data-pet-tool="rest"]').compareDocumentPosition(n.querySelector(".scene-pet"))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(d.locator(".pet-growth")).toContainText("Cared for on 1 day.");
  await d.locator(".pet-growth>summary").click(); await press(d,"Invite my pet back");
  await expect(d.locator(".pet-growth")).not.toHaveAttribute("open");
});
test("photography: the picture stays where it is when the photo buttons come",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const d=await start(page,"openPhotographyWalk","Photography walk"), top=()=>d.locator(".hobby-stage>svg").evaluate(n=>Math.round(n.getBoundingClientRect().top));
  const before=await top(); await tap(d,360,180);
  await expect(d.getByRole("button",{name:"May I take your picture?"})).toBeVisible();
  expect(Math.abs(await top()-before)).toBeLessThanOrEqual(2);
});
test("My pet: keyboard controls remain focused during care",async({page})=>{
  await page.goto(url); await page.evaluate(()=>mainPages.show("pets"));
  await key(page,page.locator('#screen [data-tile="pet-room"]'));
  const d=page.getByRole("dialog",{name:"My pet"});
  await key(page,d.getByRole("button",{name:"Choose turtle"}));
  const brush=d.getByRole("button",{name:"Brush my pet"});
  await key(page,brush); await expect(brush).toBeFocused();
  await expect(said(d)).toContainText("gently brush");
});
for(const width of [320,768,1280]) test("photography and My pet stay inside the window at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  for(const [open,title] of [["openPhotographyWalk","Photography walk"],["openMyPet","My pet"]]){
    const d=await start(page,open,title);
    expect(await d.evaluate(n=>n.scrollWidth<=n.clientWidth+1)).toBe(true);
  }
});

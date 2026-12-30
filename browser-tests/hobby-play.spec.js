/** Fishing, mini golf and bowling: played by touching the picture, or with buttons by keyboard. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844},contextOptions:{reducedMotion:"reduce"}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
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
  for(const [word,title] of [["bowling","Go bowling"],["fishing","Lakeside fishing"],["golf","Miniature golf"],["photography","Photography walk"],["my pet","My pet"],["mosaic","Make a mosaic"],["potted","Potted plants"]]){ await box.fill(word); await expect(find.locator('[data-find^="tile:"]').filter({hasText:title})).toHaveCount(1); await expect(find.locator('[data-find^="go:"],[data-find^="hobby:"]').filter({hasText:title})).toHaveCount(0); }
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
test("mosaic: pick a color, tap a tile, try another design, and find it again after a reload",async({page})=>{
  let d=await start(page,"openMosaic","Make a mosaic"); const part=n=>d.locator('.hobby-stage [data-part="'+n+'"]');
  await expect(said(d)).toHaveText("Pick a color, then tap a tile.");
  await press(d,"Blue"); await expect(d.getByRole("button",{name:"Blue",exact:true})).toHaveAttribute("aria-pressed","true");
  await part(5).click(); await expect(said(d)).toHaveText("Tile 6 is blue.");
  await part(5).click(); await expect(said(d)).toHaveText("Tile 6 is cream.");
  await press(d,"Undo"); await expect(d.locator(".hobby-stage>svg")).toHaveAttribute("aria-label","Your mosaic. Squares, with cream and blue.");
  await d.getByText("Pick a design",{exact:true}).click(); await press(d,"Boat");
  // The list folds away, and the picture is in view again.
  await expect(d.getByRole("button",{name:"Flower",exact:true})).toBeHidden(); await expect(d.locator(".hobby-stage>svg")).toBeInViewport({ratio:0.9});
  await press(d,"Show me an idea");
  // The sail lies on top of the sky, so a tap on it colors the sail.
  await press(d,"Plum"); await tap(d,175,150); await expect(said(d)).toHaveText("Tile 10 is plum.");
  await page.reload(); await page.evaluate(()=>openMosaic()); d=page.getByRole("dialog",{name:"Make a mosaic"});
  await expect(d.locator(".hobby-stage>svg")).toHaveAttribute("aria-label",/^Your mosaic\. Boat, with .*plum/);
});
test("mosaic: an empty one can't hang, a colored one hangs in the gallery",async({page})=>{
  const d=await start(page,"openMosaic","Make a mosaic");
  await press(d,"Hang it in the gallery"); await expect(said(d)).toHaveText("Color a tile first. Then you can hang it.");
  await press(d,"Show me an idea"); await press(d,"Hang it in the gallery"); await expect(said(d)).toHaveText("It hangs in the artwork gallery now.");
  await press(d,"See the gallery"); await expect(d).toHaveCount(0);
  await expect(page.getByRole("img",{name:"Your mosaic 1. Squares, with gold and teal."})).toBeVisible();
});
test("mosaic with only a keyboard: the tile keeps its place, and the picture shows which one it is",async({page})=>{
  await page.goto(url); await page.evaluate(()=>mainPages.show("make")); await page.locator("#screen .page-more>summary").click();
  await key(page,page.locator('#screen [data-tile="art-studio"]'));
  const d=page.getByRole("dialog",{name:"Make a mosaic"}), tile=c=>d.getByRole("button",{name:"Paint tile 3 ("+c+")",exact:true});
  await tile("cream").focus(); await expect(d.locator(".mosaic-mark")).toHaveAttribute("d",/^M/);
  await page.keyboard.press("Enter"); await expect(tile("teal")).toBeFocused();
});
test("potted plants: tap a pot from seed to basket, and offer some to Walt",async({page})=>{
  const d=await start(page,"openPottedPlants","Potted plants"), pot=id=>d.locator('[data-pot="'+id+'"]');
  await expect(d.getByText("Nothing yet. Pick a plant when you see stars.")).toBeVisible();
  for(const id of ["basil","mint"]) for(let i=0;i<4;i++) await pot(id).click();
  await expect(said(d)).toHaveText("You picked some mint. It’s in your basket.");
  await press(d,"Offer to Walt: some mint"); await expect(said(d)).toHaveText("Walt: No, thank you. I have so much mint at home. It stays in your basket.");
  await expect(d.getByText("Mint: 1",{exact:true})).toBeVisible();
  await press(d,"Offer to Walt: some basil"); await expect(said(d)).toContainText("Thank you!"); await expect(d.getByText(/^Basil: /)).toHaveCount(0);
  await d.locator('[data-name="tomato"]').click(); await press(d,"Ask Walt"); await expect(said(d)).toHaveText("Walt: The tomato looks thirsty.");
});
test("potted plants with only a keyboard: the pot keeps its place while it grows",async({page})=>{
  await page.goto(url); await page.evaluate(()=>mainPages.show("pets")); await page.locator("#screen .page-more>summary").click();
  await key(page,page.locator('#screen [data-tile="garden-beds"]'));
  const d=page.getByRole("dialog",{name:"Potted plants"}), pot=d.locator('[data-plant="lavender"]');
  await key(page,pot); await expect(pot).toBeFocused(); await expect(pot).toContainText("Water lavender");
  await page.keyboard.press("Enter"); await page.keyboard.press("Enter"); await expect(pot).toContainText("Pick lavender");
});
for(const width of [320,768,1280]) test("mosaic and potted plants fit at "+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  for(const [open,title] of [["openMosaic","Make a mosaic"],["openPottedPlants","Potted plants"]]){
    const d=await start(page,open,title);
    expect(await d.evaluate(n=>n.scrollWidth<=n.clientWidth+1),open).toBe(true);
    await expect(d.locator(".hobby-stage>svg"),open).toBeInViewport({ratio:0.95});
  }
  // The colors are close enough to the picture to use both without scrolling.
  const d=await start(page,"openMosaic","Make a mosaic"); await expect(d.getByRole("button",{name:"Green",exact:true})).toBeInViewport({ratio:0.95});
});
test("with motion, a watering can tips over the pot and is put away again",async({browser})=>{
  const page=await (await browser.newContext({viewport:{width:1280,height:800},reducedMotion:"no-preference"})).newPage();
  const d=await start(page,"openPottedPlants","Potted plants"), pot=d.locator('[data-pot="basil"]');
  await pot.click(); await pot.click(); await expect(d.locator(".potted-can")).toHaveCount(1); await expect(d.locator(".potted-can")).toHaveCount(0);
  // Doing the next thing puts it away at once.
  await pot.click(); await pot.click(); expect(await d.locator(".potted-can").count()).toBe(0);
  await page.context().close();
});

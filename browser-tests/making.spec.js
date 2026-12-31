/** Making things my way: more ways to paint, mosaics, comics and beats (roadmap items 761–780). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses these buttons, one after the other. */
const press=async(root,...names)=>{ for(const name of names) await root.getByRole("button",{name,exact:true}).click(); };
/** Opens a window and gives it back. */
const start=async(page,open,title)=>{ await page.goto(url); await page.evaluate(name=>globalThis[name](),open); return page.getByRole("dialog",{name:title}); };
/** Opens a part that is folded away. */
const unfold=(d,words)=>d.locator("summary").filter({hasText:words}).first().click();
/** A blank page with one flower on it, a bit left of the middle. */
const flower=async page=>{ const d=await start(page,"openPaint","Paint studio"); await press(d,"A blank page","Stamps"); const box=await d.locator(".paint-page").boundingBox(); await d.locator(".paint-page").click({position:{x:box.width/3,y:box.height/2}}); await expect(d.locator(".paint-page")).toHaveAccessibleName("1 flower."); return d; };
const pageOf=d=>d.locator(".paint-page");

test("the mirror paints both sides, one Undo takes both, and a line on the screen turns it off (761)",async({page})=>{
  const d=await flower(page); await unfold(d,"More ways to paint"); await press(d,"Mirror my painting"); await expect(d.getByRole("button",{name:"Keep my picture"})).toBeHidden(); await press(d,"Left and right","Start painting");
  await expect(d.getByRole("heading",{name:"My picture"})).toBeFocused(); await expect(pageOf(d)).toBeInViewport({ratio:.9}); await expect(d.locator(".helper-line")).toContainText("The mirror is on: left and right.");
  await pageOf(d).click({position:{x:40,y:40}}); await expect(pageOf(d)).toHaveAccessibleName("3 flowers."); await press(d,"Undo"); await expect(pageOf(d)).toHaveAccessibleName("1 flower.");
  await press(d,"Turn off the mirror"); await expect(d.locator(".helper-line")).toHaveCount(0); await pageOf(d).click({position:{x:40,y:40}}); await expect(pageOf(d)).toHaveAccessibleName("2 flowers.");
});
test("a finger paints inside a stencil right away, and what is cut stays when the stencil is lifted (763)",async({page})=>{
  const d=await start(page,"openPaint","Paint studio"); await press(d,"A blank page"); await unfold(d,"More ways to paint"); await press(d,"Paint inside a shape","Heart");
  // The first touch on the page closes the choices and draws.
  const box=await pageOf(d).boundingBox(); await page.mouse.move(box.x+20,box.y+box.height/2); await page.mouse.down(); await page.mouse.move(box.x+box.width-20,box.y+box.height/2,{steps:5}); await page.mouse.up();
  await expect(d.locator(".paint-way")).toBeHidden(); await expect(pageOf(d)).toHaveAccessibleName("1 line. Some of it is inside a heart."); await expect(pageOf(d).locator("[data-mark] [clip-path]")).toHaveCount(1);
  await press(d,"Paint anywhere"); await expect(d.locator(".helper-line")).toHaveCount(0); await expect(pageOf(d).locator("[data-mark] [clip-path]")).toHaveCount(1); await expect(d.locator(".paint-mark path")).toHaveCount(0);
});
test("a color comes from the picture, by touch or from the list, and nothing changes in the picture (764)",async({page})=>{
  const d=await flower(page); await unfold(d,"More ways to paint"); await press(d,"Use a color from my picture"); await expect(d.getByRole("button",{name:"Pink (flower)"})).toBeVisible();
  // A tap on empty paper is no color. A tap on the middle of the flower is yellow.
  await pageOf(d).click({position:{x:15,y:15}}); await expect(d.locator(".paint-stage~[role=status]")).toHaveText("Tap something with a color.");
  const box=await pageOf(d).boundingBox(); await pageOf(d).click({position:{x:box.width/3,y:box.height/2}}); await expect(d.locator(".paint-stage~[role=status]")).toHaveText("Your next color is yellow. You are drawing now.");
  await expect(d.locator(".paint-colors [aria-pressed=true]")).toContainText("Yellow"); await expect(d.locator('.paint-tools [data-value="line"]')).toHaveAttribute("aria-pressed","true"); await expect(pageOf(d)).toHaveAccessibleName("1 flower.");
});
test("a stamp moves with the arrow keys or a tap, and Put it back or Undo returns it (762)",async({page})=>{
  const d=await flower(page), at=()=>pageOf(d).locator('[data-mark="0"]>g').getAttribute("transform"), first=await at(); await unfold(d,"More ways to paint"); await press(d,"Move a stamp or a shape"); await expect(d.locator(".paint-way")).toContainText("Which one?"); await press(d,"Flower 1");
  await page.keyboard.press("ArrowRight"); await press(d,"Down"); expect(await at()).not.toBe(first); await press(d,"Put it back"); expect(await at()).toBe(first);
  await unfold(d,"More ways to paint"); await press(d,"Move a stamp or a shape"); const box=await pageOf(d).boundingBox(); await pageOf(d).click({position:{x:box.width/3,y:box.height/2}}); await expect(d.getByRole("heading",{name:"Move Flower 1"})).toBeVisible();
  await pageOf(d).click({position:{x:50,y:50}}); await press(d,"Done"); const moved=await at(); expect(moved).not.toBe(first); await expect(pageOf(d)).toHaveAccessibleName("1 flower."); await press(d,"Undo"); expect(await at()).toBe(first); await press(d,"Redo"); expect(await at()).toBe(moved);
});
test("other paper is only a try until someone uses it (765)",async({page})=>{
  const d=await flower(page), paper=pageOf(d).locator(":scope>rect"); await unfold(d,"More ways to paint"); await press(d,"Change the paper","Blue"); await expect(paper).toHaveAttribute("fill","#3a7bd0"); await press(d,"Go back to my paper"); await expect(paper).toHaveAttribute("fill","#ffffff");
  await press(d,"Undo"); await expect(pageOf(d)).toHaveAccessibleName("Nothing on the page yet."); await unfold(d,"More ways to paint"); await press(d,"Change the paper","Blue","Use this paper"); await expect(paper).toHaveAttribute("fill","#3a7bd0"); await press(d,"Undo"); await expect(paper).toHaveAttribute("fill","#ffffff");
  // A picture to color covers its paper, so it isn't offered there.
  await press(d,"Keep my picture","All pictures","Color: Sailboat"); await unfold(d,"More ways to paint"); await expect(d.getByRole("button",{name:"Mirror my painting"})).toBeVisible(); await expect(d.getByRole("button",{name:"Change the paper"})).toHaveCount(0);
});

const said=d=>d.locator(".hobby-say"), tile=(d,n)=>d.locator('.hobby-stage [data-part="'+(n-1)+'"]');
test("mosaic: two tiles trade colors, by number or in the picture (766)",async({page})=>{
  const d=await start(page,"openMosaic","Make a mosaic"); await press(d,"Show me an idea"); const color=n=>tile(d,n).getAttribute("fill"), was=[await color(1),await color(2)]; await unfold(d,"More to try"); await press(d,"Swap two tiles"); await expect(d.locator(".mosaic-notes text")).toHaveCount(12);
  await d.getByRole("button",{name:"Tile 1 (gold)"}).click(); await tile(d,2).click({position:{x:8,y:8}}); await expect(said(d)).toHaveText("Tiles 1 and 2 traded colors."); expect([await color(1),await color(2)]).toEqual(was.reverse());
  await press(d,"Done"); await expect(d.locator(".mosaic-notes text")).toHaveCount(0); await press(d,"Undo"); expect([await color(1),await color(2)]).toEqual(was.reverse());
});
test("mosaic: kept tiles show a lock and stay the same when an idea comes, also after a reload (768)",async({page})=>{
  let d=await start(page,"openMosaic","Make a mosaic"); await press(d,"Show me an idea"); const was=await tile(d,1).getAttribute("fill"); await unfold(d,"More to try"); await press(d,"Keep some tiles"); await d.getByRole("button",{name:"Tile 1 (gold)"}).click(); await press(d,"Show me an idea","Done");
  await expect(d.locator(".helper-line")).toContainText("1 tile stays as it is."); await expect(tile(d,1)).toHaveAttribute("fill",was); await press(d,"Red"); await tile(d,1).click({position:{x:8,y:8}}); await expect(said(d)).toContainText("Tile 1 stays as it is."); await expect(tile(d,1)).toHaveAttribute("fill",was);
  await page.reload(); d=await start(page,"openMosaic","Make a mosaic"); await expect(d.locator(".mosaic-notes rect")).toHaveCount(1); await press(d,"Let them all change"); await expect(d.locator(".mosaic-notes rect")).toHaveCount(0); await press(d,"Red"); await tile(d,1).click({position:{x:8,y:8}}); await expect(said(d)).toHaveText("Tile 1 is red.");
});
test("mosaic: a border is only a try until someone uses it, and stripes come back after a reload (767, 769)",async({page})=>{
  let d=await start(page,"openMosaic","Make a mosaic"); const all=async()=>d.locator(".mosaic-art [data-part]").evaluateAll(list=>list.map(n=>n.getAttribute("fill"))), before=await all(); await unfold(d,"More to try"); await press(d,"Make a border"); await d.getByRole("group",{name:"First color"}).getByRole("button",{name:"Plum"}).click(); await d.getByRole("group",{name:"Second color"}).getByRole("button",{name:"Gold"}).click();
  await expect(said(d)).toHaveText("Your border is plum and gold."); expect(new Set(await all()).size).toBe(3); await press(d,"Go back"); expect(await all()).toEqual(before); await unfold(d,"More to try"); await press(d,"Make a border","Use this border"); const now=await all(); expect(now).not.toEqual(before); expect([now[5],now[6]]).toEqual([before[5],before[6]]);
  await unfold(d,"More to try"); await press(d,"Add stripes or dots"); await d.getByRole("group",{name:"Which color?"}).getByRole("button",{name:"Teal"}).click(); await press(d,"Stripes"); await expect(d.locator(".hobby-stage>svg")).toHaveAttribute("aria-label",/striped teal/);
  d=await start(page,"openMosaic","Make a mosaic"); await expect(d.locator(".hobby-stage>svg")).toHaveAttribute("aria-label",/striped teal/); await expect(d.locator('.mosaic-art path[fill^="url("]').first()).toBeAttached();
});
test("mosaic: a second version hangs beside the first, and a full gallery asks what comes down (770)",async({page})=>{
  const d=await start(page,"openMosaic","Make a mosaic"), kept=()=>page.evaluate(()=>mosaicKit.load(localStorage).kept.length); await press(d,"Show me an idea","Hang it in the gallery"); await press(d,"Hang it in the gallery"); await expect(said(d)).toHaveText("This one hangs in the gallery already."); expect(await kept()).toBe(1);
  await press(d,"Show me an idea","Hang it in the gallery"); await expect(d.getByRole("heading",{name:"You have a mosaic like this"})).toBeVisible(); await press(d,"Go back"); expect(await kept()).toBe(1); await press(d,"Hang it in the gallery","Hang both"); expect(await kept()).toBe(2);
  // Ten more, so the wall is full.
  await page.evaluate(()=>{ let s=mosaicKit.load(localStorage); while(!mosaicKit.isFull(s)) s=mosaicKit.hang(s); mosaicKit.save(localStorage,s); }); const e=await start(page,"openMosaic","Make a mosaic"); await unfold(e,"Pick a design"); await press(e,"Boat","Show me an idea","Hang it in the gallery"); await expect(e.getByRole("heading",{name:"The gallery is full"})).toBeVisible(); await press(e,"Keep them all"); expect(await kept()).toBe(12);
  expect(await page.evaluate(()=>mosaicKit.load(localStorage).kept.some(m=>m.design==="boat"))).toBe(false); await press(e,"Hang it in the gallery"); await e.getByRole("button",{name:/^Take down mosaic 1\./}).click(); await expect(said(e)).toContainText("Mosaic 1 came down"); expect(await page.evaluate(()=>mosaicKit.load(localStorage).kept.at(-1).design)).toBe("boat"); expect(await kept()).toBe(12);
});

test("comic: a box without words, who talks first, a close-up and the same room again (771–774)",async({page})=>{
  const d=await start(page,"openComicMaker","Comic maker"); await press(d,"A joke"); const pic=d.locator(".comic-art[role=img]").first(), views=()=>pic.locator(".comic-scene").getAttribute("viewBox"), whole=await views(); await unfold(d,"More for this box");
  await d.getByRole("group",{name:"Who talks first?"}).getByRole("button",{name:"Me"}).click(); await expect(pic).toHaveAccessibleName(/I say: “Who’s there\?” Sam says: “Knock, knock!”/); await expect(pic.locator(".comic-turn")).toHaveText(["1","2"]);
  await press(d,"Sam up close"); expect(await views()).not.toBe(whole); await expect(pic).toHaveAccessibleName(/Close-up of Sam/); await expect(pic.locator(".comic-say").first()).toBeVisible(); await press(d,"The whole place"); expect(await views()).toBe(whole);
  await press(d,"No words in this box"); await expect(d).toContainText("If you save it this way, the words are gone."); await expect(d.getByRole("button",{name:"No words in this box"})).toBeFocused(); await expect(pic).toHaveAccessibleName(/Nobody says a word\. $|Nobody says a word\.$/); await expect(pic.locator(".comic-say")).toHaveCount(0); await expect(d.getByRole("textbox",{name:"Words under the box"})).toHaveCount(0);
  await press(d,"No words in this box"); await expect(pic).toHaveAccessibleName(/Knock, knock!/); await press(d,"Use this room again"); await expect(d.getByRole("button",{name:"Box 4"})).toBeVisible(); await expect(d.getByRole("button",{name:"Box 2"})).toHaveAttribute("aria-pressed","true"); await expect(pic).toHaveAccessibleName(/^Box 2\. Home\. Sam, excited\. Me\.\s*$/);
});
test("comic: another ending is only a try until someone keeps one (775)",async({page})=>{
  const d=await start(page,"openComicMaker","Comic maker"), saved=()=>page.evaluate(()=>{ const c=comicKit.load(localStorage)[0]; return [c.boxes.length,c.boxes.at(-1).text,Boolean(c.other)]; }); await press(d,"What happened today","Keep my comic"); const was=await saved(); await press(d,"Try another ending"); await d.getByRole("textbox",{name:"Words under the box"}).fill("I went back out."); await press(d,"Go back without it"); expect(await saved()).toEqual(was);
  await press(d,"Try another ending"); await d.getByRole("textbox",{name:"Words under the box"}).fill("I went back out."); await press(d,"Compare the endings"); expect(await saved()).toEqual(was); await press(d,"Keep both"); expect(await saved()).toEqual([3,"Now I’m home.",true]);
  await press(d,"Pick one ending","Keep the other ending"); expect(await saved()).toEqual([3,"I went back out.",false]); await press(d.locator(".undo-note"),"Undo"); expect(await saved()).toEqual([3,"Now I’m home.",true]);
});

test("beats: one sound alone, softer, moved and copied, without losing a pad (776, 777, 779, 780)",async({page})=>{
  const d=await start(page,"openMusicMaker","Beat maker"), row=name=>d.getByRole("group",{name}).locator(".song-pad").evaluateAll(list=>list.map(b=>b.getAttribute("aria-pressed")==="true"));
  const drum=await row(/^Drum/), clap=await row(/^Clap/); await unfold(d,"Change one sound"); await press(d,"Hear only this sound"); await expect(d.getByRole("button",{name:"Hear only this sound"})).toBeFocused(); await expect(d.locator(".helper-line")).toHaveText(/You hear only the drum\./); expect(await row(/^Clap/)).toEqual(clap);
  await press(d,"Soft"); await expect(d.locator(".song-bars .is-on")).toHaveCount(1); await press(d,"Off"); expect(await row(/^Drum/)).toEqual(drum); await press(d,"Full"); await press(d,"Hear all the sounds"); await expect(d.locator(".helper-line")).toHaveCount(0);
  await press(d,"One beat later"); expect(await row("Drum")).toEqual([drum.at(-1),...drum.slice(0,-1)]); expect(await row("Clap")).toEqual(clap); await press(d,"One beat earlier"); expect(await row("Drum")).toEqual(drum);
  await press(d,"Copy beats 1 to 4"); expect((await row("Clap")).slice(4)).toEqual(clap.slice(0,4)); await press(d.locator(".undo-note"),"Undo"); expect(await row("Clap")).toEqual(clap);
});
test("beats: part 2 waits for the first beat, and Stop cancels it (778)",async({page})=>{
  const d=await start(page,"openMusicMaker","Beat maker"), part=n=>d.getByRole("group",{name:"Parts of the song"}).getByRole("button",{name:new RegExp("^Part "+n)}); await part(2).click(); await expect(part(2)).toHaveAttribute("aria-pressed","true"); await expect(d.locator('.song-pad[aria-pressed="true"]')).toHaveCount(0); await press(d,"High tune, beat 1"); await part(1).click();
  await press(d,"Play"); await part(2).click(); await expect(part(2)).toHaveText("Part 2, next"); await press(d,"Stop"); await expect(part(1)).toHaveAttribute("aria-pressed","true"); await expect(part(2)).toHaveText("Part 2");
  await press(d,"Play"); await part(2).click(); await expect(part(2)).toHaveAttribute("aria-pressed","true",{timeout:9000}); await expect(d.locator('.song-pad[aria-pressed="true"]')).toHaveCount(1); await press(d,"Stop","Save this song"); expect(await page.evaluate(()=>Boolean(musicMaker.load(localStorage)[0].two))).toBe(true);
});

/** Stickers and celebrations: earned once, declinable on the card, and off when turned off. */
const {test,expect}=require("@playwright/test");
const {seeMore}=require("./frame-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Opens the games page. */
const play=async page=>{ await page.goto(url); await page.locator('.main-menu [data-page="play"]').click(); await page.locator('#screen [data-tile="games"]').click(); await seeMore(page); };

test("finishing a story earns a sticker once and the book lists it",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-first-day"));
  const story=page.locator("dialog.skills-practice");
  for(let i=0;i<6 && !(await story.locator(".lesson-outcome").count());i++) await story.locator(".lesson-answer").first().click();
  const card=page.locator(".sticker-card");
  await expect(card).toContainText("First story");
  await card.getByRole("button",{name:"Close sticker"}).click();
  await story.getByRole("button",{name:"Try it again"}).click();
  for(let i=0;i<6 && !(await story.locator(".lesson-outcome").count());i++) await story.locator(".lesson-answer").first().click();
  await expect(page.locator(".sticker-card")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openStickerBook());
  const book=page.locator("dialog.sticker-book");
  await book.getByRole("button",{name:"Stories"}).click();
  await expect(book.locator(".sticker-item").filter({hasText:"First story"})).toContainText("Earned");
});

test("someone can say no to the sticker card right on the card, and what they celebrate stays as it was",async({page})=>{
  await page.goto(url);
  // Both settings used the same key for a while, so choosing one wiped out the other.
  await page.evaluate(()=>localStorage.setItem("practiceworld.celebrate.v1",JSON.stringify({picks:["eid"],birthday:""}))); await page.reload();
  /** A pretend browser storage, so nothing real is saved. */
  const keys=()=>page.evaluate(()=>["celebrate","holidays"].map(k=>localStorage.getItem("practiceworld."+k+".v1"))); expect((await keys())[0]).toBeNull(); expect((await keys())[1]).toContain("eid");
  await page.setViewportSize({width:390,height:844}); await page.evaluate(()=>practiceEvents.emit("game-tried",{id:"memory"}));
  // On a phone it is two short rows: the card must not hide what someone wants to press.
  await expect.poll(async()=>(await page.locator(".sticker-card").boundingBox()).height).toBeLessThan(150);
  await page.locator(".sticker-card").getByRole("button",{name:"Don’t show these"}).click(); await expect(page.locator(".sticker-card")).toHaveCount(0);
  await page.evaluate(()=>practiceEvents.emit("game-tried",{id:"find"})); await expect(page.locator(".sticker-card")).toHaveCount(0); expect((await keys())[0]).toBe("off"); expect((await keys())[1]).toContain("eid");
  // The stickers are in the book all the same.
  expect(await page.evaluate(()=>stickerView.count())).toBeGreaterThan(0);
  await page.evaluate(()=>openCelebrations()); await expect(page.getByRole("dialog",{name:"What I celebrate"})).toBeVisible();
});

test("celebrations Off show no card; Full adds confetti only when motion is allowed",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(url);
  await page.evaluate(()=>localStorage.setItem("practiceworld.celebrate.v1","off"));
  await page.reload();
  await page.evaluate(()=>practiceEvents.emit("game-tried",{id:"memory"}));
  await expect(page.locator(".sticker-card")).toHaveCount(0);
  await expect(page.locator("#status, [role=status]").first()).toBeAttached();
  await page.evaluate(()=>localStorage.setItem("practiceworld.celebrate.v1","full"));
  await page.reload();
  await page.evaluate(()=>practiceEvents.emit("game-tried",{id:"find"}));
  await expect(page.locator(".sticker-card .sticker-confetti")).toHaveCount(1);
});

test("ten stickers grow a fountain in the town square",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>localStorage.setItem("practiceworld.stickers.v1",JSON.stringify({earned:stickerBook.catalog.slice(0,10).map(s=>s.id),seen:{}})));
  await page.goto("about:blank");
  await page.goto(url+"#welcome");
  await expect(page.locator(".front-door-hero svg[data-setting=street]")).toHaveAttribute("data-growth",/fountain/);
});

test("a whole memory game can be played with the keyboard",async({page})=>{
  await play(page);
  await page.locator('[data-tile="memory"]').click();
  const game=page.locator("dialog.game-memory");
  await expect(game.locator(".memory-card")).toHaveCount(8);
  await game.getByRole("button",{name:"6 cards"}).click();
  await expect(game.locator(".memory-card")).toHaveCount(6);
  await page.keyboard.press("Escape");
  // A known deal, so the test knows where the pairs are.
  await page.evaluate(()=>openMemoryGame(6,42));
  const pairs=await page.evaluate(()=>{ const d=memoryGame.deal(42,6), out=[]; d.cards.forEach((c,i)=>{ const j=d.cards.findIndex((o,k)=>k>i&&o.key===c.key); if(j>0) out.push([i,j]); }); return out; });
  const cards=page.locator("dialog.game-memory .memory-card");
  for(const [i,j] of pairs){
    // On December 31 this press was lost once and never again in 250 tries. If it happens again, this line says where the keyboard was.
    await cards.nth(i).focus(); await expect(cards.nth(i)).toBeFocused(); await page.keyboard.press("Enter");
    await expect(cards.nth(i)).not.toHaveAttribute("aria-label",/face down/);
    await cards.nth(j).focus(); await page.keyboard.press("Enter");
  }
  await expect(page.locator("dialog.game-memory .game-status")).toHaveText("You found all the pairs!");
});

test("Find it works with Tab and Enter",async({page})=>{
  await play(page);
  await page.locator('[data-tile="find"]').click();
  const game=page.locator("dialog.game-find");
  await expect(game.locator(".find-list li").first()).toBeVisible();
  const want=await page.evaluate(()=>[...document.querySelectorAll("dialog.game-find .find-list li span:last-child")].map(n=>n.textContent));
  for(const name of want){ await game.getByRole("button",{name,exact:true}).focus(); await page.keyboard.press("Enter"); }
  await expect(game.locator(".game-status")).toHaveText("You found everything on the list!");
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openStickerBook());
  await page.locator("dialog.sticker-book").getByRole("button",{name:"Games"}).click();
  await expect(page.locator("dialog.sticker-book .sticker-item").filter({hasText:"Sharp eyes"})).toContainText("Earned");
});

test("bus route level 1 can be finished with arrow keys and Enter",async({page})=>{
  await play(page);
  await page.locator('[data-tile="route"]').click();
  const game=page.locator("dialog.game-route");
  await game.locator('[data-cell="0"]').focus();
  for(let i=0;i<4;i++){ await page.keyboard.press("ArrowRight"); await page.keyboard.press("Enter"); }
  await expect(game.locator(".game-status")).toHaveText("The bus can get to the library!");
  // The road runs side to side here, so the tiles do too.
  const tile=game.locator('[data-cell="2"]');
  await expect(tile).toHaveAttribute("aria-label","Road, row 1, column 3, joins right and left");
  await expect(tile.locator(".route-road-line")).toHaveAttribute("d","M100 50Q50 50 0 50");
  await game.getByRole("button",{name:"Next level"}).click();
  await expect(game.locator("h3")).toContainText("Level 2 of 8");
});

test("Sort it can be finished tap-then-tap",async({page})=>{
  await play(page);
  await page.locator('[data-tile="sort"]').click();
  const game=page.locator("dialog.game-sort");
  await expect(game.locator(".sort-item").first()).toBeVisible();
  // The picture stays out of the name. Otherwise a screen reader says "T-shirt, white large square, White shirt".
  await expect(game.getByRole("button",{name:"White shirt",exact:true})).toBeVisible();
  const plan=await page.evaluate(()=>sortGame.sets.laundry.items.map(i=>[i[1],sortGame.sets.laundry.bins.find(b=>b[0]===i[3])[1]]));
  await game.locator(".sort-item").filter({hasText:"Blue jeans"}).click();
  await game.locator(".sort-bin-button").filter({hasText:"Lights"}).click();
  await expect(game.locator(".game-status")).toContainText("Try another place");
  for(const [item,bin] of plan){
    await game.locator(".sort-item").filter({hasText:item}).click();
    await game.locator(".sort-bin-button").filter({hasText:bin}).click();
  }
  await expect(game.locator(".game-status")).toHaveText("All sorted!");
});

test("the lemonade stand serves three customers",async({page})=>{
  await play(page);
  await page.locator('[data-tile="lemonade"]').click();
  const game=page.locator("dialog.game-lemonade");
  await game.getByRole("button",{name:"Go straight to the stand"}).click();
  for(let n=0;n<3;n++){
    await game.getByRole("button",{name:"Count up for me"}).click();
    const pieces=await page.evaluate(()=>[...document.querySelectorAll("dialog.game-lemonade .lemon-help li")].slice(1).map(li=>li.textContent.match(/Add a (.+) to make/)[1]));
    for(const p of pieces) await game.locator(".lemon-coin").filter({hasText:new RegExp("^"+p.replace("$","\\$")+"$")}).click();
    await game.getByRole("button",{name:"Hand over the change"}).click();
    await expect(game.locator(".game-status")).toContainText("That's right");
    await game.getByRole("button",{name:n<2?"Next customer":"Finish"}).click();
  }
  await expect(game.getByRole("heading",{name:"Sold out!"})).toBeVisible();
});

test("Find it pictures sit centered inside their boxes",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("http://127.0.0.1:8000/");
  await page.evaluate(()=>openFindGame());
  const off=await page.evaluate(()=>[...document.querySelectorAll("dialog.game-find .find-item")].map(b=>{
    const box=b.getBoundingClientRect(), r=document.createRange(); r.selectNodeContents(b); const pic=r.getBoundingClientRect();
    return Math.round(Math.abs((pic.left+pic.right)/2-(box.left+box.right)/2));
  }));
  expect(off.length).toBeGreaterThan(10);
  expect(Math.max(...off)).toBeLessThanOrEqual(4);
});

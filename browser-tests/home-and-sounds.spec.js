/** My apartment, the sound of each place, and looking like me (roadmap items 124, 126 and 130). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();

test("change a room by keyboard, find it again later, and open a tool from the room",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openApartment());
  const d=page.getByRole("dialog",{name:"My apartment"});
  await press(d,"Kitchen"); await d.locator(".room-edit summary").focus(); await page.keyboard.press("Enter");
  const before=await d.locator(".room-picture svg").first().innerHTML(), gold=d.getByRole("group",{name:"Towel"}).last().getByRole("button",{name:"Gold"});
  await gold.focus(); await page.keyboard.press("Enter");
  await expect(gold).toHaveAttribute("aria-pressed","true"); expect(await d.locator(".room-picture svg").first().innerHTML()).not.toBe(before);
  await page.reload(); await page.evaluate(()=>openApartment("kitchen"));
  await d.locator(".room-edit summary").click(); await expect(gold).toHaveAttribute("aria-pressed","true");
  await press(d,"Recipes"); await expect(page.locator("dialog[open]").last()).toContainText("Recipes");
});
test("try a new look and put it back, see it in the evening and hear it in words (751–755)",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openApartment());
  const d=page.getByRole("dialog",{name:"My apartment"}), said=d.locator(".room-said"), saved=()=>page.evaluate(()=>apartment.load(localStorage).living);
  const before=await saved(), spot=()=>d.locator('[data-spot="album"]').evaluate(b=>b.style.left), left=await spot();
  await d.locator(".room-edit summary").click(); await press(d,"Try a new look first"); await press(d,"Sofa on the right");
  expect(await spot()).not.toBe(left); expect(await saved()).toEqual(before);
  await press(d,"Put it back"); await expect(said).toContainText("back to how it was"); expect(await spot()).toBe(left);
  await press(d,"Try a new look first"); await press(d,"Sofa on the right"); await press(d,"Keep this look"); await expect(said).toContainText("saved"); expect((await saved()).layout).toBe("right");
  const light=d.getByRole("group",{name:"Light",exact:true}), art=()=>d.locator(".room-picture svg").first().innerHTML();
  // The evening is a dark blue layer over the room (#181b4d). The wall under it keeps its color.
  const wall=await page.evaluate(()=>apartment.colors[apartment.load(localStorage).living.wall][1]);
  await expect(light).toHaveCount(1); await expect(light.getByRole("button",{name:"Daylight",exact:true})).toBeVisible();
  await press(light,"Daylight");
  const day=await art(); expect(day).not.toContain("#181b4d");
  await expect(light.getByRole("button",{name:"Daylight",exact:true})).toHaveAttribute("aria-pressed","true");
  await press(light,"Evening"); expect(await art()).toContain("#181b4d");
  await expect(light.getByRole("button",{name:"Evening",exact:true})).toHaveAttribute("aria-pressed","true");
  for(const picture of [day,await art()]) expect(picture).toContain(wall);
  expect(await saved()).toEqual({...before,layout:"right"});
  await press(d,"Tell me about my rooms"); await expect(d.locator(".room-tour")).toContainText("It’s on the right"); await press(d,"Next: Kitchen"); await expect(d.locator("h3")).toHaveText("Kitchen"); await expect(d.locator('.page-choices [aria-pressed="true"]')).toHaveText("Kitchen"); await expect(d.locator("h3")).toBeFocused();
  await press(d,"Back to the picture"); await expect(d.locator(".room-picture")).toBeVisible();
});
test("no sound until Play is pressed, and every stop button stops it",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openPlaceSounds());
  const d=page.getByRole("dialog",{name:"The sound of each place"}), words=d.locator(".noise-words");
  await expect(words).toContainText("Level: Quiet"); expect(await page.evaluate(()=>soundFx.hasContext())).toBe(false);
  await press(d,"Play the sound"); await expect(d.getByRole("button",{name:"Stop the sound"})).toBeVisible();
  await press(d,"Busier"); await expect(words).toContainText("Level: Usual"); expect(await page.evaluate(()=>soundFx.playing())).toBe(true);
  await page.evaluate(()=>document.getElementById("audio-stop").click());
  await expect(d.getByRole("button",{name:"Play the sound"})).toBeVisible(); expect(await page.evaluate(()=>soundFx.playing())).toBe(false);
  await press(d,"Bus"); await expect(d.locator(".noise-listen h3")).toHaveText("Listen to Kwame");
  await press(d,"Read it instead"); await expect(d.locator(".noise-said")).toContainText("Pine Street");
  await press(d,"Vine Street"); await expect(d.locator(".noise-listen")).toContainText("You can ask Kwame to say it again");
  await press(d,"Pine Street"); await expect(d.locator(".noise-listen")).toContainText("Yes. Kwame said");
  await press(d,"Play the sound"); await page.keyboard.press("Escape"); await expect(d).toBeHidden();
  // The close event comes a moment after the window hides.
  await expect.poll(()=>page.evaluate(()=>soundFx.playing())).toBe(false);
});
test("the avatar studio has a walker, a prosthetic arm and a hijab, and keeps them together",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openAvatarEditor());
  const look=page.locator(".avatar-editor-preview");
  for(const [part,choice] of [["Mobility","Walker"],["Arms","Prosthetic arm"],["Hair style","Hijab"]]){ await press(page,part); await press(page,choice); }
  await expect(look.locator(".walk-with")).toHaveCount(1); await expect(look.locator('path[fill="#8d9aa8"]')).toHaveCount(1);
});

test("a blocked phone can still read the line, cancel a pending start and enter Quiet space",async({page})=>{
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  await page.addInitScript(()=>{
    window.attempts=[];
    window.audioBuffers=0;
    window.AudioContext=class{
      constructor(){this.state="suspended";}
      resume(){return new Promise((resolve,reject)=>window.attempts.push({block:()=>reject(Error("Blocked")),allow:()=>{this.state="running";resolve();}}));}
      createBuffer(){window.audioBuffers++;throw Error("Must not play");}
    };
  });
  await page.goto(url);
  await page.evaluate(()=>openPlaceSounds("bus"));
  const d=page.getByRole("dialog",{name:"The sound of each place"}), status=d.locator(".noise-words");
  await press(d,"Play the sound");
  await expect(status).toContainText("Starting the sound");
  await page.evaluate(()=>window.attempts[0].block());
  await expect(status).toContainText("didn’t start");
  await press(d,"Read it instead");
  await expect(d.locator(".noise-said")).toContainText("Pine Street");
  await press(d,"Play the sound");
  await press(d,"Stop the sound");
  await press(d,"Play the sound");
  await press(d,"Quiet space");
  await expect(page.locator("dialog.quiet-space[open]")).toBeVisible();
  await page.evaluate(()=>{window.attempts[1].allow();window.attempts[2].allow();});
  await page.keyboard.press("Escape");
  await expect(d.getByRole("button",{name:"Play the sound"})).toBeVisible();
  expect(await page.evaluate(()=>[window.audioBuffers,soundFx.pending(),soundFx.playing()])).toEqual([0,false,false]);
  expect(errors).toEqual([]);
});

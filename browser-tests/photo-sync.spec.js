/** Photo sync: saved only when asked, on a second device, and deletable; guests are asked for an email. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
test.beforeEach(({page})=>page.route("**/auth/v1/settings",r=>r.fulfill({json:{external:{anonymous_users:true,google:false,email:true}}})));

// A pretend Supabase library with one private folder kept in memory. `guest` picks the kind of account.
const fake=guest=>{
  window.__files={};
  const user={id:"u-test",is_anonymous:guest,email:guest?"":"me@example.com"};
  /** What to tell when someone signs in or out. */
  let listener=()=>{}, clock=0;
  /** A finished answer, like the one from the account service. */
  const done=v=>Promise.resolve(v);
  const store={
    list:folder=>done({data:Object.entries(window.__files).filter(([k])=>k.startsWith(folder+"/")).map(([k,v])=>({name:k.slice(folder.length+1),updated_at:v.at})),error:null}),
    upload:(k,blob)=>{ window.__files[k]={blob,at:new Date(Date.now()+clock++).toISOString()}; return done({data:{},error:null}); },
    download:k=>done({data:window.__files[k].blob,error:null}),
    remove:list=>{ list.forEach(k=>delete window.__files[k]); return done({data:[],error:null}); }
  };
  /** A pretend sign-in library: no real server, with photo room for a signed-in person and none for a guest. */
  window.supabase={createClient:()=>({
    auth:{onAuthStateChange:f=>{ listener=f; },getSession:()=>done({data:{session:null}}),signInAnonymously:()=>{ listener("SIGNED_IN",{user}); return done({data:{user}}); },signOut:()=>{ listener("SIGNED_OUT",null); return done({}); }},
    rpc:name=>done({data:name==="pw_photo_room"?(guest?0:20971520):null,error:null}),
    storage:{from:()=>store},
    from:()=>({
      upsert:rows=>({select:()=>done({data:(Array.isArray(rows)?rows:[rows]).map(r=>({key:r.key,updated_at:new Date().toISOString()})),error:null}),then:(a,b)=>done({error:null}).then(a,b)}),
      select:()=>({eq:()=>done({data:[],error:null})})
    })
  })};
};
/** Puts a small photo in one place of the album. */
const addPhoto=(page,slot)=>page.evaluate(async slot=>{
  const c=document.createElement("canvas"); c.width=c.height=40; c.getContext("2d").fillRect(0,0,20,40);
  await photoStore.attach(slot,await new Promise(r=>c.toBlob(r)));
},slot);
/** The photos that the pretend online storage has. */
const files=page=>page.evaluate(()=>Object.keys(window.__files).sort());

test("photos are saved only when asked, arrive on a second device, and can be deleted",async({page})=>{
  await page.addInitScript(fake,false);
  await page.goto(url);
  await addPhoto(page,"step:bus:0");
  await addPhoto(page,"about:memory-1");
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await d.getByRole("button",{name:"Try as a guest"}).click();
  await expect(d.locator("#photo-sync-toggle")).toBeHidden();
  await d.locator("#sync-toggle").check();
  await expect(d.locator("#photo-sync-toggle")).toBeVisible();
  await expect(d.locator("#photo-sync-toggle")).not.toBeChecked();
  expect(await files(page)).toEqual([]);
  await d.locator("#photo-sync-toggle").check();
  await expect(d.locator(".photo-sync-note")).toContainText("Your photos are saved.");
  await expect(d.locator(".photo-sync-note")).toContainText("of 20 MB left");
  expect(await files(page)).toEqual(["u-test/p1/step_bus_0.jpg"]);

  // A second device: same account, no photos and nothing remembered.
  await page.evaluate(()=>{ localStorage.removeItem(photoStore.MAP); localStorage.removeItem(photoSync.META); });
  await page.evaluate(()=>photoSync.run());
  await expect(d.locator(".photo-sync-note")).toContainText("1 photo came from your other device.");
  expect(await page.evaluate(async()=>!!(await photoStore.url("step:bus:0")))).toBe(true);

  // Removing it here removes the copy too.
  await page.evaluate(async()=>{ await photoStore.detach("step:bus:0"); await photoSync.run(); });
  expect(await files(page)).toEqual([]);

  await addPhoto(page,"step:tea:1");
  await page.evaluate(()=>photoSync.run());
  expect(await files(page)).toEqual(["u-test/p1/step_tea_1.jpg"]);
  await d.getByRole("button",{name:"Delete my saved photos…"}).click();
  await d.getByRole("button",{name:"Yes, delete the copies"}).click();
  await expect(d.locator(".photo-sync-note")).toHaveText("The copies are deleted. Your photos are still on this device.");
  expect(await files(page)).toEqual([]);
  await expect(d.locator("#photo-sync-toggle")).not.toBeChecked();
  expect(await page.evaluate(async()=>!!(await photoStore.url("step:tea:1")))).toBe(true);
});

test("a guest is told to add an email first",async({page})=>{
  await page.addInitScript(fake,true);
  await page.goto(url);
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await d.getByRole("button",{name:"Try as a guest"}).click();
  await d.locator("#sync-toggle").check();
  await expect(d.locator("#photo-sync-toggle")).toBeDisabled();
  await expect(d.locator(".photo-sync-panel")).toContainText("Add an email to your account first.");
});

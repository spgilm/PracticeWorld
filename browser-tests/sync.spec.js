/** Sync in a browser: off until switched on, offline changes, newer copies and Bring back. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
test.beforeEach(({page})=>page.route("**/auth/v1/settings",r=>r.fulfill({json:{external:{anonymous_users:true,google:false,email:true}}})));

// A pretend Supabase library: same calls as the real one, with an in-memory table.
const fake=()=>{
  window.__cloud=[];
  const user={id:"u-test",is_anonymous:true,email:""};
  /** What to tell when someone signs in or out. */
  let listener=()=>{};
  /** A finished answer, like the one from the account service. */
  const done=v=>Promise.resolve(v);
  /** A pretend sign-in library with a pretend cloud in window.__cloud. */
  window.supabase={createClient:()=>({
    auth:{
      onAuthStateChange:f=>{ listener=f; },
      getSession:()=>done({data:{session:null}}),
      signInAnonymously:()=>{ listener("SIGNED_IN",{user}); return done({data:{user}}); },
      signOut:()=>{ listener("SIGNED_OUT",null); return done({}); }
    },
    rpc:()=>done({}),
    /** A pretend table: saves rows into the pretend cloud, each stamped a little later than the one before. */
    from:table=>({
      upsert:rows=>{
        const list=(Array.isArray(rows)?rows:[rows]).map(r=>({...r,updated_at:new Date(Date.now()+window.__cloud.length).toISOString()}));
        if(table==="sync_blobs") for(const r of list){ const i=window.__cloud.findIndex(c=>c.profile_id===r.profile_id&&c.key===r.key); if(i>=0) window.__cloud[i]=r; else window.__cloud.push(r); }
        return {select:()=>done({data:list.map(r=>({key:r.key,updated_at:r.updated_at})),error:null}),then:(a,b)=>done({error:null}).then(a,b)};
      },
      select:()=>({eq:(col,v)=>done({data:window.__cloud.filter(r=>r[col]===v).map(r=>({key:r.key,value:r.value,updated_at:r.updated_at})),error:null})})
    })
  })};
};

test("sync is off until switched on, and an offline change goes up when back online",async({page,context})=>{
  await page.addInitScript(fake);
  await page.goto(url);
  await page.evaluate(()=>localStorage.setItem("practiceworld.academy.v1",'["seizure"]'));
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await d.getByRole("button",{name:"Try as a guest"}).click();
  await expect(d.locator(".account-who")).toHaveText("You're signed in as a guest on this device.");
  expect(await page.evaluate(()=>window.__cloud.length)).toBe(0);
  await d.locator("#sync-toggle").check();
  await expect.poll(()=>page.evaluate(()=>window.__cloud.find(r=>r.key==="academy")?.value)).toEqual(["seizure"]);
  await expect(page.locator("#sync-status")).toHaveText("☁ Synced");
  expect(await page.evaluate(()=>window.__cloud.every(r=>r.profile_id==="p1"))).toBe(true);
  await context.setOffline(true);
  await page.evaluate(()=>localStorage.setItem("practiceworld.academy.v1",'["seizure","privacy"]'));
  await page.evaluate(()=>practiceSync.run());
  await expect(page.locator("#sync-status")).toHaveText("☁ Offline");
  await context.setOffline(false);
  await expect.poll(()=>page.evaluate(()=>window.__cloud.find(r=>r.key==="academy")?.value)).toEqual(["seizure","privacy"]);
  await expect(page.locator("#sync-status")).toHaveText("☁ Synced");
});

test("when both copies changed nothing moves until someone picks, and Bring back undoes it",async({page})=>{
  await page.addInitScript(fake);
  await page.goto(url);
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.goals.v2",'["mine"]'); localStorage.setItem("pw-sync-on","true"); });
  await page.evaluate(()=>openAccount());
  const d=page.locator("dialog.account-screen");
  await d.getByRole("button",{name:"Try as a guest"}).click();
  await expect.poll(()=>page.evaluate(()=>window.__cloud.some(r=>r.key==="goals"))).toBe(true);
  // the other device saves later
  await page.evaluate(()=>{ const r=window.__cloud.find(r=>r.key==="goals"); r.value=["theirs"]; r.updated_at="2099-01-01T00:00:00.000Z"; localStorage.setItem("practiceworld.goals.v2",'["mine","changed"]'); });
  await page.evaluate(()=>practiceSync.run());
  await expect(d.getByRole("region",{name:"Which one do you want to keep?"})).toContainText("Goals");
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.goals.v2"))).toBe('["mine","changed"]');
  await d.getByRole("button",{name:"Use my account’s, Goals"}).click();
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("practiceworld.goals.v2"))).toBe('["theirs"]');
  await expect(d.getByRole("button",{name:"Show the latest"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
  await page.evaluate(()=>openAccount());
  await d.locator(".sync-bring-back").click();
  expect(await page.evaluate(()=>localStorage.getItem("practiceworld.goals.v2"))).toBe('["mine","changed"]');
});

test("sync code loads only after sign-in",async({page})=>{
  await page.addInitScript(fake);
  await page.goto(url);
  expect(await page.evaluate(()=>typeof globalThis.practiceSync)).toBe("undefined");
  await page.evaluate(()=>openAccount());
  await page.locator("dialog.account-screen").getByRole("button",{name:"Try as a guest"}).click();
  await expect(page.locator("#sync-toggle")).toBeVisible();
});

test("demo mode pauses sync",async({page})=>{
  await page.addInitScript(fake);
  await page.goto(url);
  await page.evaluate(async()=>{ await practiceAccount.guest(); await practiceLoader.loadAll(practiceLoader.lazy.sync); });
  await page.evaluate(()=>{ localStorage.setItem("practiceworld.demo.v1","1"); localStorage.setItem("pw-sync-on","true"); localStorage.setItem("practiceworld.goals.v2",'["g"]'); });
  const s=await page.evaluate(async()=>{ await practiceSync.run(); return practiceSync.state(); });
  expect(s).toEqual({state:"off",note:"Sync is paused in demo mode."});
  expect(await page.evaluate(()=>window.__cloud.length)).toBe(0);
});

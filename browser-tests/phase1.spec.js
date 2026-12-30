/** Printing My day, and backups that load back or change nothing when wrong. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();
/** Counts prints and never opens the print window. */
const stubPrint=page=>page.addInitScript(()=>{window.__printed=0;window.print=()=>{window.__printed++;};});

test("My day and its steps print as clean sheets",async({page})=>{
  await stubPrint(page);
  await page.goto(url);
  await press(page,"My day");
  await press(page,"Print my day");
  await expect.poll(()=>page.evaluate(()=>window.__printed)).toBe(1);
  const sheet=page.locator("#print-sheet");
  await expect(sheet.locator("h1")).toHaveText("My day");
  expect(await sheet.locator(".print-list li").count()).toBeGreaterThan(3);
  await page.getByRole("button",{name:"Show steps"}).first().click();
  await press(page,"Print these steps");
  await expect.poll(()=>page.evaluate(()=>window.__printed)).toBe(2);
  expect(await page.locator("#print-sheet .print-steps li").count()).toBeGreaterThan(1);
});

test("a backup file saves and loads back after a check",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>localStorage.setItem("practiceworld.mytools.v1",JSON.stringify({about:{name:"Sam"},goals:[],wheel:[]})));
  await press(page,"My day");
  await press(page,"My tools");
  await press(page,"Back up or move my data");
  const dialog=page.getByRole("dialog",{name:"Back up or move my data"});
  const download=page.waitForEvent("download");
  await press(dialog,"Save a backup file");
  const file=await download;
  expect(file.suggestedFilename()).toMatch(/^practiceworld-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const text=require("node:fs").readFileSync(await file.path(),"utf8");
  expect(JSON.parse(text).data["practiceworld.mytools.v1"]).toContain("Sam");
  await page.evaluate(()=>localStorage.removeItem("practiceworld.mytools.v1"));
  await dialog.getByLabel("Load a backup file").setInputFiles({name:"b.json",mimeType:"application/json",buffer:Buffer.from(text)});
  await expect(dialog).toContainText("Loading it replaces what is saved in this browser.");
  await press(dialog,"Replace with this backup");
  await page.waitForLoadState("load");
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("practiceworld.mytools.v1"))).toContain("Sam");
});

test("a wrong file changes nothing",async({page})=>{
  await page.goto(url);
  await press(page,"My day");
  await press(page,"My tools");
  await press(page,"Back up or move my data");
  const dialog=page.getByRole("dialog",{name:"Back up or move my data"});
  await dialog.getByLabel("Load a backup file").setInputFiles({name:"x.json",mimeType:"application/json",buffer:Buffer.from("{\"hello\":1}")});
  await expect(dialog.getByRole("status")).toHaveText("This file is not a PracticeWorld backup.");
  await expect(dialog.getByRole("button",{name:"Replace with this backup"})).toHaveCount(0);
});

test("PracticeWorld can be installed and works offline",async({page,request})=>{
  await page.goto(url);
  const href=await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest=await (await request.get(url+href)).json();
  expect(manifest.display).toBe("standalone");
  for(const icon of manifest.icons)expect((await request.get(url+icon.src)).ok()).toBe(true);
  const worker=await request.get(url+"sw.js");
  expect(worker.ok()).toBe(true);
  expect(await worker.text()).toContain("caches.open");
});

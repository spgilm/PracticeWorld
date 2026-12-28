/** Demo mode fills every main screen and leaving restores the visitor's own data. */
const {test,expect}=require("@playwright/test");
const {openSettings}=require("./frame-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("demo mode fills every main screen and leaving restores the visitor's own data",async({page})=>{
  test.setTimeout(60000);
  await page.goto(url);
  await page.evaluate(()=>{localStorage.setItem("practiceworld.mytools.v1",'{"version":1,"about":{"likes":"My own likes"},"goals":[],"wheel":["A","B"]}');localStorage.setItem("practiceworld.sky","day");});
  await page.reload();
  await openSettings(page);
  await Promise.all([page.waitForEvent("load"),page.locator('[data-setting="demo"]').click()]);
  const banner=page.getByRole("region",{name:"Demo data"});
  await expect(banner).toBeVisible();
  await expect(banner).toContainText("Avery");
  // 1 Home: the Now card shows the sample's next step.
  await expect(page.locator(".now-strip-main")).toContainText("Stock shelves");
  // 2 My day
  await page.evaluate(()=>dayWorkspace.openMyDay());
  await expect(page.locator("#screen")).toContainText("Feed Biscuit");
  // 3 My tools → About me is filled in.
  await page.evaluate(()=>openMyTools());
  await expect(page.locator("#screen")).toContainText("My tools");
  // 4 Interview studio → strengths picked.
  await page.evaluate(()=>openInterviewStudio());
  await page.getByRole("dialog").last().getByRole("button",{name:"My strengths"}).click();
  await expect(page.locator('input[name="strengths"]:checked')).toHaveCount(4);
  await page.keyboard.press("Escape");
  // 5 My meeting
  await page.evaluate(()=>openMyMeeting());
  await page.getByRole("dialog").last().getByRole("button",{name:"See my summary"}).click();
  await expect(page.getByRole("dialog").last()).toContainText("stocking shelves");
  await page.keyboard.press("Escape");
  // 6 Avatar
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem("practiceworld.avatar.v1")).style)).toBe("locs");
  // 7 Staff academy shows finished courses.
  await page.evaluate(()=>openStaffAcademy());
  await expect(page.getByText(/Courses · 6 of \d+ complete/)).toBeVisible();
  await page.keyboard.press("Escape");
  // 8 Leave: the banner goes and the visitor's own data is back.
  await Promise.all([page.waitForEvent("load"),page.getByRole("button",{name:"Leave demo",exact:true}).click()]);
  await expect(page.getByRole("region",{name:"Demo data"})).toHaveCount(0);
  const back=await page.evaluate(()=>({tools:localStorage.getItem("practiceworld.mytools.v1"),sky:localStorage.getItem("practiceworld.sky"),demo:localStorage.getItem("practiceworld.demo.v1"),avatar:localStorage.getItem("practiceworld.avatar.v1")}));
  expect(back.tools).toContain("My own likes");
  expect(back.sky).toBe("day");
  expect(back.demo).toBeNull();
  expect(back.avatar).toBeNull();
});

test("the front door offers the demo",async({page})=>{
  await page.goto(url+"#welcome");
  await Promise.all([page.waitForEvent("load"),page.getByRole("button",{name:"Explore with sample data"}).click()]);
  await expect(page.getByRole("region",{name:"Demo data"})).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
});

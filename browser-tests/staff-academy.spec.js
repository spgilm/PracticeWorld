/** The staff academy in a browser: teach, practice and check a course, and the ethics code. */
const {test,expect}=require("@playwright/test");
const {tool}=require("./academy-kit.js");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:true}).click();

test("staff academy teaches, practices and checks a Massachusetts reporting course",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await press(page,"For staff and supporters");
  await press(page,"Staff academy");
  const dialog=page.getByRole("dialog",{name:"Staff academy"});
  await expect(dialog.getByRole("heading",{name:"Courses · 0 of "+require("../src/staff-academy.js").courses.length+" complete"})).toBeVisible();
  await expect(dialog.getByRole("heading",{name:"Staff academy",exact:true})).toBeFocused();
  await expect(dialog.locator("#staff-language")).toBeInViewport();
  await press(dialog,"Reporting abuse and neglect");
  await expect(dialog.locator(".academy-state-rules")).toContainText("1-800-426-9009");
  await expect(dialog.locator(".academy-state-rules h4")).toHaveText("In Massachusetts");
  await press(dialog,"Practice");
  await expect(dialog.locator(".role-scene .scene-person")).toHaveCount(1);
  await press(dialog,"Make sure they're safe, listen and explain you have to tell people who can help");
  await press(dialog,"Call the abuse hotline now and follow up with the written report");
  await expect(dialog.locator(".lesson-outcome")).toContainText("made the report yourself");
  await press(dialog,"Check");
  const form=dialog.getByRole("form",{name:"Quick check"});
  await form.getByLabel("No. Reasonable suspicion is enough").check();
  await form.getByLabel("No. You still make your own report").check();
  await form.getByLabel("I have to tell people who can help keep you safe").check();
  await press(form,"Check my answers");
  await expect(form.locator(".academy-result")).toContainText("3 of 3 correct. Course complete in this browser.");
  await press(dialog,"Back to courses");
  await expect(dialog.getByRole("button",{name:"Reporting abuse and neglect · Complete"})).toBeFocused();
  expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
});

test("a course offers its activity first, and the question is there on the way back",async({page})=>{
  await page.setViewportSize({width:320,height:700});
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy("doctor-visits"));
  const course=page.locator("dialog.staff-academy"), offer=course.locator(".academy-walk"), trip=page.locator("dialog.check-in[open]");
  await expect(offer).toContainText("you can skip it");
  await expect(offer.locator(".academy-walk-after")).toBeHidden();
  const start=offer.getByRole("button",{name:"Open “Check in for a visit”"});
  await start.click();
  await expect(trip).toContainText("Where do you check in?");
  await expect(trip).toHaveAttribute("data-walk-first","doctor-visits");
  // Someone who only had a look isn't asked about it.
  await page.keyboard.press("Escape");
  await expect(start).toBeFocused();
  await expect(offer.locator(".academy-walk-after")).toBeHidden();
  await start.click();
  await trip.locator('[data-tap="desk"]').click();
  await page.keyboard.press("Escape");
  await expect(trip).toHaveCount(0);
  await expect(offer.getByText("Who did Dana talk to at the desk?")).toBeFocused();
  // It stays while someone reads the rest of the course.
  await press(course,"Check"); await press(course,"Learn");
  await expect(offer).toContainText("stand to the side");
  expect(await course.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
  // A question about one situation opens that situation.
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openStaffAcademy("relationships"));
  await offer.getByRole("button",{name:"Open “Join a group”"}).click();
  await expect(page.locator("dialog.join-in[open]")).toContainText("Can I give you a hug?");
});

test("the ethics code has nine parts with a situation each, and leads to the courses that practice it",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy");
  await tool(dialog,"Ethics code");
  await expect(dialog.locator(".ethics-part")).toHaveCount(9);
  await dialog.locator('[data-part="privacy"]').click();
  await press(dialog,"Give a short answer to be polite");
  await expect(dialog.locator(".lesson-feedback")).toHaveText("Even a short answer shares something private.");
  await press(dialog,"Say that is Dana's to share");
  await expect(dialog.locator(".lesson-feedback")).toContainText("stayed private");
  await press(dialog,"Privacy and confidentiality");
  await expect(dialog.locator(".academy-ethics")).toHaveText("This course practices: Confidentiality and Privacy");
  await press(dialog,"Back to the ethics code");
  await expect(dialog.getByRole("heading",{name:"Confidentiality and Privacy"})).toBeFocused();
  await press(dialog,"All nine parts");
  await expect(dialog.locator('[data-part="privacy"]')).toBeFocused();
  await press(dialog,"Back to courses");
  await expect(dialog.locator('[data-tool="ethics"]')).toBeFocused();
});

test("the state and language fold into one line once chosen",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy());
  const dialog=page.locator("dialog.staff-academy"), line=dialog.locator(".academy-setup summary strong");
  await expect(line).toHaveText("Massachusetts · English");
  await dialog.locator(".academy-state select").selectOption("NY");
  await expect(line).toHaveText("New York · English");
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openStaffAcademy());
  await expect(dialog.locator(".academy-setup")).not.toHaveAttribute("open","");
  await expect(line).toHaveText("New York · English");
});

test("a slow connection shows that the Staff academy is opening",async({page})=>{
  await page.route("**/src/bundles/academy.js",async route=>{ await new Promise(done=>setTimeout(done,1500)); await route.continue(); });
  await page.goto(url);
  await page.evaluate(()=>{ location.hash="#go=course:reporting"; });
  await expect(page.locator(".loading-note p")).toHaveText("Opening the Staff academy…");
  await expect(page.locator("dialog.staff-academy")).toBeVisible();
  await expect(page.locator(".loading-note")).toHaveCount(0);
});

test("retrying a staff trip brings the question back and leaves the next player trip unmarked",async({page})=>{
  let connected=false;
  await page.route(/\/src\/(bundles\/firstShift|first-shift|ui-first-shift)\.js(\?.*)?$/, route=>connected?route.continue():route.abort());
  await page.goto(url);
  await page.evaluate(()=>openStaffAcademy("job-coach"));
  const course=page.locator("dialog.staff-academy[open]");
  await course.locator(".academy-walk button").click();
  const retry=course.locator(".load-retry");
  await expect(retry).toBeVisible();
  connected=true;
  await press(retry,"Try again");
  const walkthrough=page.locator("dialog.first-shift[open]");
  await expect(walkthrough).toHaveAttribute("data-walk-first","job-coach");
  await expect(walkthrough).toHaveAttribute("data-walk-trip","first-shift");
  await expect(walkthrough).toContainText("label maker");
  await walkthrough.locator('[data-tap="ask"]').click();
  await walkthrough.locator('[data-tap="again"]').click();
  await page.keyboard.press("Escape");
  await expect(course.locator(".academy-walk-question")).toBeFocused();
  await page.keyboard.press("Escape");
  await page.evaluate(()=>openFirstShift());
  await expect(walkthrough).not.toHaveAttribute("data-walk-first",/.*/);
  await walkthrough.locator('[data-tap="clock"]').click();
  await expect(walkthrough).toContainText("clocked in");
});

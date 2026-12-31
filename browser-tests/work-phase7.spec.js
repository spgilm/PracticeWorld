/** Work in a browser: the career explorer, the resume and a pretend job application. */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]}});
const url="http://127.0.0.1:8000/";

test("career explorer: filter by animals, open a card and follow Try it",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await page.evaluate(()=>openCareers());
  const d=page.locator("dialog.careers");
  await expect(d.locator("[data-career]").first()).toBeInViewport();
  await d.getByRole("button",{name:/Animals/}).click();
  await expect(d.locator("[data-career]")).toHaveCount(1);
  await d.locator('[data-career="animal-care"]').click();
  await expect(d.locator("h3")).toHaveText("Animal care helper");
  await d.getByRole("button",{name:"Try it: Animal shelter"}).click();
  await expect(page.locator("dialog.skills-practice")).toBeVisible();
});

test("build a resume, print it and find it after a reload",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ window.printed=null; window.printSheet=t=>{ window.printed=t; }; openResume(); });
  const d=page.locator("dialog.resume");
  await d.getByLabel("Name").fill("Avery");
  await d.getByRole("button",{name:"Next"}).click();
  await d.getByRole("button",{name:"On time"}).click();
  await d.getByRole("button",{name:"Next"}).click();
  await d.getByLabel("Where").fill("Greenway Market");
  await d.getByLabel("What I did (job title)").fill("Stocker");
  await d.getByRole("button",{name:"Add",exact:true}).click();
  await d.getByRole("button",{name:"Next"}).click();
  await d.getByRole("button",{name:"Next"}).click();
  await expect(d.locator(".resume-preview")).toContainText("Stocker, Greenway Market");
  await d.getByRole("button",{name:"Print my resume"}).click();
  expect(await page.evaluate(()=>window.printed)).toBe("Resume");
  await page.reload();
  expect(await page.evaluate(async()=>{ await practiceLoader.loadGroup("resume"); return resumeKit.load().name; })).toBe("Avery");
});

test("fill and submit a pretend job application",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openJobApplication());
  const d=page.locator("dialog.job-application");
  await d.getByRole("button",{name:"Send it (pretend)"}).click();
  await expect(d.locator(".app-notes")).toContainText("Add your name");
  await d.getByLabel("Full name").fill("Avery Park");
  await d.getByLabel("Phone number").fill("555-123-4567");
  await d.getByRole("button",{name:"Mon Morning"}).click();
  await d.getByRole("button",{name:"Send it (pretend)"}).click();
  await expect(d.getByRole("heading",{name:"Application sent (pretend)!"})).toBeVisible();
});

test("finish a full workday with the keyboard",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openWorkday());
  const d=page.locator("dialog.workday");
  await d.getByRole("button",{name:"Car wash"}).focus(); await page.keyboard.press("Enter");
  for(let i=0;i<10;i++){
    await d.locator(".lesson-answer").first().focus(); await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
  }
  await expect(d.getByRole("heading",{name:"End of the day"})).toBeVisible();
});

test("benefits basics open and read aloud",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{ window.read=[]; window.privateRead=[]; practiceAudio.readAuthored=t=>{ window.read.push(t); }; practiceAudio.readText=t=>{ window.privateRead.push(t); }; openBenefits(); });
  const d=page.locator("dialog.benefits");
  await expect(d).toContainText("Talk to a free benefits counselor");
  await d.locator(".benefits-card").first().getByRole("button",{name:"Read aloud"}).click();
  expect((await page.evaluate(()=>window.read)).join(" ")).toContain("Gross pay");
  expect(await page.evaluate(()=>window.privateRead)).toEqual([]);
});

test("job coach mode: build a set, practice it and print the checklist",async({page})=>{
  await page.goto(url);
  await page.evaluate(async()=>{ window.printed=null; window.printSheet=t=>{ window.printed=t; }; await practiceLoader.loadGroup("work"); showJobCoach(); });
  const d=page.locator("dialog.job-coach");
  await d.getByRole("button",{name:"Custodial"}).click();
  await d.locator("fieldset input").nth(0).uncheck();
  await d.getByRole("button",{name:"Make the practice set"}).click();
  await d.getByRole("button",{name:"Print the checklist"}).click();
  await expect.poll(()=>page.evaluate(()=>window.printed)).toBe("Custodial checklist");
  await d.getByRole("button",{name:"Practice these steps"}).click();
  await expect(page.locator(".vs-step-label")).toBeVisible();
});

test("a how-to video on a step plays with captions and can be deleted",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>dayWorkspace.openSteps("get-dressed"));
  await page.locator(".video-picker input[type=file]").setInputFiles({name:"how-to.webm",mimeType:"video/webm",buffer:Buffer.from("GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYEC","base64")});
  await expect(page.locator(".step-video video")).toBeAttached();
  await page.getByLabel(/Caption/).fill("Put on your shirt first");
  await page.getByLabel(/Caption/).press("Tab");
  await expect(page.locator(".video-caption")).toHaveText("Put on your shirt first");
  await page.getByRole("button",{name:"Delete the video"}).click();
  await expect(page.locator(".step-video")).toHaveCount(0);
});

test("a volunteering story adds to the resume",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-vol-pantry"));
  const d=page.locator("dialog.skills-practice");
  await d.getByRole("button",{name:"Check dates and sort by type"}).click();
  await d.getByRole("button",{name:"Put it in the expired bin"}).click();
  await d.getByRole("button",{name:/^Say “Welcome\. I can show you around”/}).click();
  await d.getByRole("button",{name:"Say yes",exact:true}).click();
  await d.getByRole("button",{name:"Add this volunteering to my resume"}).click();
  expect(await page.evaluate(()=>resumeKit.load().experience.map(e=>e.place))).toContain("Town food pantry");
});

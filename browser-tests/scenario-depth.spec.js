/** Story follow-ups: they remember choices, replay and return focus. */
const {test,expect}=require("@playwright/test");
const url="http://127.0.0.1:8000/";
test.use({viewport:{width:393,height:873},isMobile:true,hasTouch:true});
test("an original story remains complete and its optional follow-up remembers different choices, supports replay and returns focus",async({page})=>{
  await page.addInitScript(()=>{
    window.depthSpeech=[];
    Object.defineProperty(window,"speechSynthesis",{value:{getVoices:()=>[],cancel(){},resume(){},addEventListener(){},speak(u){window.depthSpeech.push(u.text);u.onstart?.();u.onend?.();}}});
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  });
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-customer"));
  const original=page.locator("dialog[open]").last();
  for(const label of ["Say “Aisle 4” and point","Walk with her to aisle 4","Tell her and offer another kind","Say “Have a nice party!” and go back to work"])
    await original.getByRole("button",{name:label,exact:true}).tap();
  await expect(original.getByRole("heading",{name:/Outcome/})).toBeVisible();
  const trigger=original.getByRole("button",{name:"Explore what happens next"});
  await trigger.tap();
  const follow=page.getByRole("dialog",{name:"Another situation"});
  await expect(follow.locator('.role-scene[data-setting="store"] [data-character="Rosa"]')).toHaveCount(1);
  await expect(follow.getByText("A customer asks for a product you have never seen.")).toBeVisible();
  await expect(follow.getByRole("button",{name:"Check the store directory"})).toBeVisible();
  await follow.getByRole("button",{name:"Read aloud",exact:true}).tap();
  await expect.poll(()=>page.evaluate(()=>window.depthSpeech.join(" "))).toContain("a product you have never seen");
  await follow.getByRole("button",{name:"Ask a coworker who knows that aisle"}).tap();
  await follow.getByRole("button",{name:"Tell the customer what we know so far"}).tap();
  await expect(follow.locator(".lesson-prompt")).toContainText("Your coworker checked the list");
  await follow.getByRole("button",{name:"Let the customer choose whether to wait or look elsewhere"}).tap();
  await expect(follow.getByRole("heading",{name:"Outcome",exact:true})).toBeVisible();
  await expect(follow.locator(".lesson-outcome")).toContainText("the customer returns for the item");
  await follow.getByRole("button",{name:"Go back one step"}).tap();
  await follow.getByRole("button",{name:"Stop here",exact:true}).tap();
  await expect(follow.locator(".lesson-outcome")).toContainText("Nothing else is required.");
  await follow.getByRole("button",{name:"Return to original practice"}).tap();
  await expect(follow).toHaveCount(0);
  await expect(original.getByRole("heading",{name:/Outcome/})).toBeVisible();
  await expect(trigger).toBeFocused();
});
test("a story whose follow-up has no text of its own doesn't offer one",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openSkillsPractice("skill-pk-label"));
  const d=page.locator("dialog[open]").last();
  for(const label of ["Pack the green one","Say sorry and swap it"]) await d.getByRole("button",{name:label,exact:true}).tap();
  await expect(d.getByRole("heading",{name:/Outcome/})).toBeVisible();
  await expect(d.getByRole("button",{name:"Try it again"})).toBeVisible();
  await expect(d.getByRole("button",{name:"Explore what happens next"})).toHaveCount(0);
});
test("staff course follow-up renders translated authored content and can stop without saving a result",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>{practiceLanguage.set("es");return practiceLanguage.prepare();});
  await page.evaluate(()=>openScenarioFollowup("academy-person-centered",null,"",true));
  const d=page.getByRole("dialog",{name:"Otra situación"});
  await expect(d).toHaveAttribute("lang","es");
  await expect(d.getByText("Un compañero propone una actividad que la persona no eligió.")).toBeVisible();
  await d.getByRole("button",{name:"Parar aquí",exact:true}).tap();
  await expect(d.getByText("Terminó esta práctica. No se requiere nada más.")).toBeVisible();
});

test("mobile bus follow-up has different immediate responses, confirmed alternative and later consequences",async({page})=>{
  await page.goto(url);
  await page.evaluate(()=>openScenarioFollowup("skill-bus-late",null));
  const d=page.getByRole("dialog",{name:"Another situation"});
  await d.getByRole("button",{name:"Ask the driver or transit staff about my stop",exact:true}).tap();
  await expect(d.locator(".lesson-prompt")).toContainText("driver points out a transfer stop");
  await expect(d.getByRole("button",{name:"Stop here",exact:true})).toBeVisible();
  await d.getByRole("button",{name:"Ask the driver where the bus stops and how to transfer",exact:true}).tap();
  await expect(d.locator(".lesson-prompt")).toContainText("driver explained an alternative");
  await d.getByRole("button",{name:"Use a confirmed route that feels right for me",exact:true}).tap();
  await expect(d.locator(".lesson-feedback")).toContainText("transit worker explains");
  await expect(d.locator(".lesson-outcome")).toContainText("Later, you reach the destination or update your arrival plan");
  await d.getByRole("button",{name:"Try it again",exact:true}).tap();
  await d.getByRole("button",{name:"Check its destination before boarding",exact:true}).tap();
  await expect(d.locator(".lesson-feedback")).toContainText("destination sign shows a different final stop");
  await expect(d.locator(".lesson-prompt")).toContainText("printed timetable and the bus sign");
  await d.getByRole("button",{name:"Ask about a familiar route instead",exact:true}).tap();
  await expect(d.locator(".lesson-prompt")).toContainText("okay to wait for a familiar route");
  await d.getByRole("button",{name:"Change my outing plan",exact:true}).tap();
  await expect(d.locator(".lesson-outcome")).toContainText("Later in the day");
  await expect(d.getByRole("button",{name:"Talk board",exact:true})).toBeVisible();
  await expect(d.getByRole("button",{name:"Quiet space",exact:true})).toBeVisible();
});

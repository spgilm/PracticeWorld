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
  await page.evaluate(()=>openSkillsPractice("skill-first-day"));
  const original=page.locator("dialog[open]").last();
  for(const label of ["Find Walt and say hello","Ask where my things go","Ask Walt to say it again","Say hi and sit on my own","Say what went well and ask one question"])
    await original.getByRole("button",{name:label,exact:true}).tap();
  await expect(original.getByRole("heading",{name:/Outcome/})).toBeVisible();
  const trigger=original.getByRole("button",{name:"Explore what happens next"});
  await trigger.tap();
  const follow=page.getByRole("dialog",{name:"Another situation"});
  await expect(follow.getByText("At your next shift, the usual supervisor is away.")).toBeVisible();
  await expect(follow.getByRole("button",{name:"Use the checklist I already have"})).toBeVisible();
  await follow.getByRole("button",{name:"Read aloud",exact:true}).tap();
  await expect.poll(()=>page.evaluate(()=>window.depthSpeech.join(" "))).toContain("usual supervisor is away");
  await follow.getByRole("button",{name:"Find the person covering the supervisor"}).tap();
  await follow.getByRole("button",{name:"Ask for one example, then decide how to proceed"}).tap();
  await expect(follow.locator(".lesson-prompt")).toContainText("You can use support");
  await follow.getByRole("button",{name:"Use the plan that fits the instructions"}).tap();
  await expect(follow.getByRole("heading",{name:"Outcome",exact:true})).toBeVisible();
  await expect(follow.locator(".lesson-outcome")).toContainText("You made an informed work plan.");
  await follow.getByRole("button",{name:"Go back one step"}).tap();
  await follow.getByRole("button",{name:"Stop here",exact:true}).tap();
  await expect(follow.locator(".lesson-outcome")).toContainText("Nothing else is required.");
  await follow.getByRole("button",{name:"Return to original practice"}).tap();
  await expect(follow).toHaveCount(0);
  await expect(original.getByRole("heading",{name:/Outcome/})).toBeVisible();
  await expect(trigger).toBeFocused();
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

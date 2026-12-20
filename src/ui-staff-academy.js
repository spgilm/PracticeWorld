/** Staff academy dialog: course list, then Learn, Practice and Check for each course.
 * Only completed course ids, their dates, the chosen state and a practice-shift score are kept, in this browser.
 * No names, answers or notes are stored. */
"use strict";
const academyStore="practiceworld.academy.v1";
function academyCompleted(){
  try { const ids=JSON.parse(localStorage.getItem(academyStore) || "[]"); return new Set(Array.isArray(ids)?ids.filter(id=>typeof id==="string"):[]); }
  catch { return new Set(); }
}
function academyMarkComplete(id){
  const done=academyCompleted(); done.add(id);
  if(typeof academyRememberDate==="function") academyRememberDate(id);
  try { localStorage.setItem(academyStore,JSON.stringify([...done].filter(key=>staffAcademy.courses.some(c=>c.id===key)))); return true; }
  catch { return false; }
}

/**
 * Open the staff academy.
 * @returns {void} Mounts a native dialog owned by dayWorkspace.open.
 */
function openStaffAcademy() {
  const data=staffAcademy, E=globalThis.practiceEngine;
  const dialog=dayWorkspace.open("Staff academy");
  dialog.classList.add("lessons","staff-academy");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div");
  dialog.append(page);
  const STATE_KEY="practiceworld.academy-state";
  let stateKey="MA";
  try { const saved=localStorage.getItem(STATE_KEY); if(saved && data.states[saved]) stateKey=saved; } catch {}
  const sourceLinks=keys=>{
    const list=el("ul",undefined,"academy-sources");
    for(const key of keys){
      const [title,href]=data.sources[key];
      const item=el("li"),link=el("a",title);
      link.href=href; link.target="_blank"; link.rel="noopener";
      item.append(link); list.append(item);
    }
    return list;
  };

  function list(previous) {
    stopSpeech();
    const done=academyCompleted();
    const rules=el("label","Rules for","vs-field academy-state");
    const select=el("select");
    for(const [key,info] of Object.entries(data.states)) { const o=el("option",info.name); o.value=key; select.append(o); }
    select.value=stateKey;
    select.onchange=()=>{ stateKey=select.value; try { localStorage.setItem(STATE_KEY,stateKey); } catch {} };
    rules.append(select);
    const tools=el("div",undefined,"academy-tools");
    tools.append(button("Note coach",()=>renderNoteCoach(page,()=>list())),
      button("Practice shift",()=>renderShiftSim(page,()=>list())),
      button("My practice record",()=>renderPracticeRecord(page,()=>list(),stateKey)));
    const heading=el("h3","Courses · "+done.size+" of "+data.courses.length+" complete");
    heading.tabIndex=-1;
    page.replaceChildren(el("p","Short courses for direct support professionals: key points, a practice scene and a quick check. Training practice only. Not a certification or legal advice."),
      rules,tools,el("p","Rules for "+Object.values(data.states).map(x=>x.name).join(", ")+". More states will be added. Always follow your agency's policies.","vs-note"),heading);
    for(const c of data.courses) {
      const entry=button(c.title+(done.has(c.id)?" · Complete":""),()=>open(c,"learn"),"lesson-entry");
      entry.dataset.course=c.id;
      entry.prepend(sceneWithPeople(c.setting,"practice-thumbnail",c.cast));
      page.append(entry);
    }
    (previous && page.querySelector('[data-course="'+previous.id+'"]') || heading).focus();
  }

  function open(c,tab) {
    stopSpeech();
    const heading=el("h3",c.title);
    heading.tabIndex=-1;
    const body=el("div");
    const tabs=pageChoices("Course parts",[["learn","Learn"],["practice","Practice"],["check","Check"]],tab,key=>{
      stopSpeech();
      body.replaceChildren(key==="learn"?learn(c):key==="practice"?practice(c,[E.begin(c.scenario)]):check(c));
    });
    page.replaceChildren(heading,tabs,body,button("Back to courses",()=>list(c)));
    heading.focus();
  }

  function learn(c) {
    const box=el("section",undefined,"academy-learn");
    const points=el("ul",undefined,"academy-points");
    for(const point of c.points) points.append(el("li",point));
    box.append(el("p",c.summary,"lesson-prompt"),points);
    if(c.rule) {
      const state=data.states[stateKey];
      const local=el("section",undefined,"academy-state-rules");
      const rules=el("ul");
      for(const rule of state.rules[c.rule]) rules.append(el("li",rule));
      local.append(el("h4","In "+state.name),rules,sourceLinks(state.sources[c.rule]));
      if(state.checked) local.append(el("p","Rules last checked "+new Date(state.checked+"T12:00:00").toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})+". Laws change: check the sources.","vs-note academy-checked"));
      box.append(local);
    }
    if(c.refs.length) box.append(el("h4","Sources"),sourceLinks(c.refs));
    box.append(button("Read aloud",()=>practiceAudio.readText([c.summary,...c.points].join(" "))));
    return box;
  }

  function practice(c,path) {
    const wrap=el("section",undefined,"academy-practice");
    const story=c.scenario, state=path.at(-1), node=story.nodes[state.node], last=state.history.at(-1);
    const title=el("h4",node.end?"Outcome":"Choice "+path.length);
    title.tabIndex=-1;
    wrap.append(sceneWithPeople(c.setting,"role-scene",c.cast),title);
    if(last) wrap.append(el("p",last.feedback,"lesson-feedback"));
    wrap.append(el("p",node.text,node.end?"lesson-outcome":"lesson-prompt"));
    const redraw=next=>{ const fresh=practice(c,next); wrap.replaceWith(fresh); fresh.querySelector("h4").focus(); };
    if(!node.end) {
      const choices=el("div",undefined,"lesson-choices");
      node.choices.forEach((option,index)=>choices.append(button(option.label,()=>redraw([...path,E.select(story,state,index)]),"lesson-answer")));
      wrap.append(choices);
    }
    const nav=el("div",undefined,"day-actions");
    if(path.length>1) nav.append(button("Go back one step",()=>redraw(path.slice(0,-1))));
    if(node.end) nav.append(button("Try it again",()=>redraw([E.begin(story)])));
    nav.append(button("Read aloud",()=>practiceAudio.readText([last?.feedback,node.text].filter(Boolean).join(" "))));
    wrap.append(nav);
    return wrap;
  }

  function check(c) {
    const form=el("form",undefined,"academy-check");
    form.setAttribute("aria-label","Quick check");
    c.check.forEach(([prompt,options],i)=>{
      const field=el("fieldset");
      field.append(el("legend",(i+1)+". "+prompt));
      options.forEach((option,j)=>{
        const label=el("label"),input=el("input");
        input.type="radio"; input.name="q"+i; input.value=String(j); input.required=true;
        label.append(input,document.createTextNode(" "+option));
        field.append(label);
      });
      field.append(el("p",undefined,"academy-why"));
      form.append(field);
    });
    const submit=el("button","Check my answers","vs-primary");
    submit.type="submit";
    const result=el("p",undefined,"academy-result");
    result.setAttribute("role","status");
    form.append(submit,result);
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const values=new FormData(form);
      let right=0;
      c.check.forEach(([,options,correct,why],i)=>{
        const ok=Number(values.get("q"+i))===correct;
        if(ok) right++;
        const note=form.querySelectorAll(".academy-why")[i];
        note.textContent=(ok?"Correct. ":"Not quite. The answer is “"+options[correct]+"”. ")+why;
        note.dataset.result=ok?"correct":"retry";
      });
      const all=right===c.check.length;
      const saved=all && academyMarkComplete(c.id);
      result.textContent=right+" of "+c.check.length+" correct. "+(all?(saved?"Course complete in this browser. ":"Course complete. ")+"Training practice only, not a certification.":"Review the notes and try again.");
    });
    return form;
  }

  list();
}

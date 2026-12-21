/** Staff academy dialog: course list, then Learn, Practice and Check for each course.
 * Browser records include course ids and dates, the last refresher date, state and shift summaries.
 * No names, answers or notes are stored. */
"use strict";
const academyStore="practiceworld.academy.v1";
function academyExplanation(ok,answer,why){
  return (ok?staffT("Correct."):staffT("Not quite. The answer is “{answer}”.",{answer:staffT(answer)}))+" "+staffT(why);
}
function academyCompleted(){
  try { const ids=JSON.parse(localStorage.getItem(academyStore) || "[]"); return new Set(Array.isArray(ids)?ids.filter(id=>typeof id==="string"):[]); }
  catch { return new Set(); }
}
function academyMarkComplete(id){
  const done=academyCompleted(); done.add(id);
  globalThis.practiceEvents?.emit("course-done",{id});
  if(typeof academyRememberDate==="function") academyRememberDate(id);
  try { localStorage.setItem(academyStore,JSON.stringify([...done].filter(key=>staffAcademy.courses.some(c=>c.id===key)))); return true; }
  catch { return false; }
}

/**
 * Open the staff academy.
 * @returns {void} Mounts a native dialog owned by dayWorkspace.open.
 */
function showStaffAcademy(courseId,assignment) {
  // Translations load on demand; English needs nothing extra.
  if(!practiceLanguage.ready()) {
    practiceLoader.busy(practiceLanguage.prepare(),"Opening the Staff academy…").then(()=>showStaffAcademy(courseId,assignment)).catch(()=>{ practiceLanguage.set("en"); showStaffAcademy(courseId,assignment); announce?.("The translation could not load, so the academy opened in English."); });
    return;
  }
  const data=staffAcademy, E=globalThis.practiceEngine;
  const dialog=dayWorkspace.open(staffT("Staff academy"));
  dialog.classList.add("lessons","staff-academy");
  // Staff text follows the staff language; the player side stays English.
  dialog.lang=practiceLanguage.htmlLang();
  dialog.querySelector(".dialog-exit")?.setAttribute("aria-label",staffT("Close Staff academy"));
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div");
  const voice=staffVoiceNotice();
  dialog.append(voice.note,page);
  globalThis.speechSynthesis?.addEventListener?.("voiceschanged",voice.update);
  dialog.addEventListener("close",()=>globalThis.speechSynthesis?.removeEventListener?.("voiceschanged",voice.update),{once:true});
  const STATE_KEY="practiceworld.academy-state";
  let stateKey="MA";
  try { const saved=localStorage.getItem(STATE_KEY); if(saved && stateRules.known(saved)) stateKey=saved; } catch {}
  const preferredState=stateKey;
  if(assignment) stateKey=assignment.state;
  // The chosen state's rules load on demand (src/states/). Start loading now; course pages wait for it.
  const stateReady=()=>stateRules.load(stateKey);
  stateReady().catch(()=>{});
  const sourceLinks=keys=>{
    const list=el("ul",undefined,"academy-sources");
    for(const key of keys){
      const [title,href]=data.sources[key]||stateRules.refs[key];
      const item=el("li"),link=el("a",title);
      link.href=href; link.target="_blank"; link.rel="noopener";
      item.append(link); list.append(item);
    }
    return list;
  };

  function academyIntro(){
    const intro=[el("p",staffT("Short courses for direct support professionals: key points, a practice scene and a quick check. Training practice only. Not a certification or legal advice."))];
    if(practiceLanguage.current()!=="en") intro.push(el("p",staffT("This translation has not been checked by a native speaker yet. If anything is unclear, use English or ask your supervisor."),"vs-note academy-translation-note"));
    return intro;
  }
  function courseButton(c,done){
      const entry=button(staffT(c.title)+(done.has(c.id)?" · "+staffT("Complete"):""),()=>open(c,"learn"),"lesson-entry");
      entry.dataset.course=c.id;
      entry.prepend(sceneWithPeople(c.setting,"practice-thumbnail",c.cast));
      return entry;
  }

  let courseQuery="", shown=false;
  function list(previous) {
    stopSpeech();
    const done=academyCompleted();
    const language=el("label",staffT("Language"),"vs-field academy-language");
    const langBox=el("select");
    langBox.id="staff-language";
    for(const [code,name] of practiceLanguage.LANGS){ const o=el("option",name); o.value=code; o.lang=code; langBox.append(o); }
    langBox.value=practiceLanguage.current();
    langBox.onchange=()=>{ practiceLanguage.set(langBox.value); dialog.close(); openStaffAcademy(undefined,assignment); };
    language.append(langBox);
    // A link never writes its state to this browser's personal preferences.
    if(assignment){
      const heading=el("h3",staffT("Your assigned practice"));
      heading.tabIndex=-1;
      const region=stateRules.list.find(s=>s.code===stateKey);
      const assigned=el("section",undefined,"assigned-courses");
      assigned.append(heading,el("p",staffT("State rules: {state}.",{state:staffT(region.name)})));
      for(const id of assignment.courses){
        const course=data.courses.find(c=>c.id===id);
        assigned.append(courseButton(course,done));
      }
      const all=button(staffT("Show all courses"),()=>{
        assignment=null;
        stateKey=preferredState;
        stateReady().catch(()=>{});
        list();
      });
      page.replaceChildren(assigned,language,...academyIntro(),all);
      (previous && assigned.querySelector('[data-course="'+previous.id+'"]') || heading).focus();
      return;
    }
    const rules=el("label",staffT("Rules for"),"vs-field academy-state");
    const select=el("select");
    const find=el("input"); find.type="search"; find.id="academy-state-find"; find.placeholder=staffT("Find a state"); find.setAttribute("aria-label",staffT("Find a state"));
    const fill=()=>{
      select.replaceChildren();
      for(const [region,states] of stateRules.grouped(find.value)){
        const group=el("optgroup"); group.label=staffT(region);
        for(const info of states){ const o=el("option",staffT(info.name)); o.value=info.code; group.append(o); }
        select.append(group);
      }
      if(!select.querySelector('option[value="'+stateKey+'"]')){ const o=el("option",staffT(stateRules.list.find(s=>s.code===stateKey)?.name||stateKey)); o.value=stateKey; select.prepend(o); }
      select.value=stateKey;
    };
    find.addEventListener("input",()=>{ fill(); const first=select.querySelector("optgroup option"); if(find.value&&first&&first.value!==stateKey){ select.value=first.value; select.onchange(); } });
    fill();
    select.onchange=()=>{ stateKey=select.value; try { localStorage.setItem(STATE_KEY,stateKey); } catch {} stateReady().catch(()=>{}); };
    rules.append(select);
    const findBox=el("div",undefined,"academy-state-find"); findBox.append(find);
    const tools=el("div",undefined,"academy-tools");
    const supervisor=button(staffT("Create a practice link"),()=>renderAssignmentBuilder(page,stateKey,()=>{
      list();
      page.querySelector(".assignment-launch").focus();
    }),"assignment-launch");
    tools.append(button(staffT("Note coach"),()=>renderNoteCoach(page,()=>list())),
      button(staffT("Practice shift"),()=>renderShiftSim(page,()=>list())),
      button(staffT("My practice record"),()=>renderPracticeRecord(page,()=>list(),stateKey)),
      button(staffT("Staff glossary"),()=>renderGlossary(page,()=>list(),(c,restore)=>open(c,"learn",restore))),
      supervisor,button(staffT("Team dashboard"),()=>renderTeamDashboard(page,()=>list())));
    // Optional account (item 81): the screen itself is in English; staff practice never syncs without asking.
    if(typeof openAccount==="function") tools.append(button(staffT("Account (optional)"),()=>openAccount(),"academy-account"));
    const heading=el("h3",staffT("Courses · {done} of {total} complete",{done:done.size,total:data.courses.length}));
    heading.tabIndex=-1;
    const intro=academyIntro();
    page.replaceChildren(...intro,language,rules,findBox,tools,
      el("p",staffT("Rules for {n} of {total} states. Always follow your agency's policies.",{n:stateRules.list.length,total:stateRules.TOTAL}),"vs-note academy-state-count"),heading);
    const search=el("input");
    search.type="search";
    search.value=courseQuery;
    const label=el("label",staffT("Find a course"),"vs-field academy-course-search");
    label.append(search);
    const count=el("p",undefined,"vs-note");
    count.setAttribute("role","status");
    page.append(label,count);
    const normalize=value=>value.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
    const entries=data.courses.map(c=>{
      const entry=courseButton(c,done);
      return {entry,terms:normalize(staffT(c.title)+" "+staffT(c.summary))};
    });
    function filterCourses(){
      courseQuery=search.value;
      const query=normalize(courseQuery);
      let n=0;
      for(const {entry,terms} of entries){
        if(terms.includes(query)){ page.append(entry); n++; }
        else entry.remove();
      }
      count.textContent=query?staffT("Matching courses · {n}",{n}):"";
    }
    search.addEventListener("input",filterCourses);
    filterCourses();
    // The first time, stay on the dialog title at the top, so the state and language choices are in view.
    const top=!shown && dialog.querySelector("h2");
    shown=true;
    (previous && page.querySelector('[data-course="'+previous.id+'"]') || top || heading).focus();
  }

  function open(c,tab,restore) {
    stopSpeech();
    const heading=el("h3",staffT(c.title));
    heading.tabIndex=-1;
    const body=el("div");
    const tabs=pageChoices(staffT("Course parts"),[["learn",staffT("Learn")],["practice",staffT("Practice")],["check",staffT("Check")]],tab,key=>{
      stopSpeech();
      body.replaceChildren(key==="learn"?learn(c):key==="practice"?practice(c,[E.begin(c.scenario)],true):check(c));
    });
    page.replaceChildren(heading,tabs,body,restore?button(staffT("Back to glossary"),()=>{ stopSpeech(); restore(); }):button(staffT("Back to courses"),()=>list(c)));
    heading.focus();
  }

  function learn(c) {
    const box=el("section",undefined,"academy-learn");
    const points=el("ul",undefined,"academy-points");
    for(const point of c.points) points.append(el("li",staffT(point)));
    box.append(el("p",staffT(c.summary),"lesson-prompt"),points);
    if(c.rule) {
      const local=el("section",undefined,"academy-state-rules");
      local.append(el("p",staffT("Loading the rules…"),"vs-note"));
      stateReady().then(state=>{ if(!state) throw new Error("missing"); local.replaceChildren(); stateSection(c,state,local); })
        .catch(()=>local.replaceChildren(el("p",staffT("The rules for this state could not load. Check your connection and try again."),"vs-note")));
      box.append(local);
    }
    if(c.refs.length) box.append(el("h4",staffT("Sources")),sourceLinks(c.refs));
    box.append(button(staffT("Read aloud"),()=>practiceLanguage.read([c.summary,...c.points])));
    return box;
  }
  function stateSection(c,state,local) {
    {
      const rules=el("ul");
      for(const rule of state.rules[c.rule]) rules.append(el("li",staffT(rule)));
      local.append(el("h4",staffT("In {state}",{state:staffT(state.name)})),rules,sourceLinks(state.sources[c.rule]));
      if(state.checked) local.append(el("p",staffT("Rules last checked {date}. Laws change: check the sources.",{date:new Date(state.checked+"T12:00:00").toLocaleDateString(practiceLanguage.locale(),{month:"long",day:"numeric",year:"numeric"})}),"vs-note academy-checked"));
      if(practiceLanguage.current()!=="en") local.append(el("p",staffT("The official rules are in English. The sources below are the final word."),"vs-note"));
    }
  }

  function practice(c,path,intro=false) {
    const wrap=el("section",undefined,"academy-practice");
    const story=c.scenario, state=path.at(-1), node=story.nodes[state.node], last=state.history.at(-1);
    const title=el("h4",node.end?staffT("Outcome"):staffT("Choice {n}",{n:path.length}));
    title.tabIndex=-1;
    wrap.append(sceneWithPeople(c.setting,"role-scene",c.cast),title);
    if(last) wrap.append(el("p",staffT(last.feedback),"lesson-feedback"));
    wrap.append(el("p",staffT(node.text),node.end?"lesson-outcome":"lesson-prompt"));
    const redraw=next=>{ const fresh=practice(c,next); wrap.replaceWith(fresh); fresh.querySelector("h4").focus(); };
    if(!node.end) {
      const choices=el("div",undefined,"lesson-choices");
      node.choices.forEach((option,index)=>choices.append(button(staffT(option.label),()=>redraw([...path,E.select(story,state,index)]),"lesson-answer")));
      wrap.append(choices);
      if(intro) courseScenes.play(wrap,c.id,choices);
    }
    const nav=el("div",undefined,"day-actions");
    if(path.length>1) nav.append(button(staffT("Go back one step"),()=>redraw(path.slice(0,-1))));
    if(node.end) nav.append(button(staffT("Try it again"),()=>redraw([E.begin(story)])));
    nav.append(button(staffT("Read aloud"),()=>practiceLanguage.read([last?.feedback,node.text])));
    wrap.append(nav);
    return wrap;
  }

  function check(c) {
    const form=el("form",undefined,"academy-check");
    form.setAttribute("aria-label",staffT("Quick check"));
    c.check.forEach(([prompt,options],i)=>{
      const field=el("fieldset");
      field.append(el("legend",(i+1)+". "+staffT(prompt)));
      options.forEach((option,j)=>{
        const label=el("label"),input=el("input");
        input.type="radio"; input.name="q"+i; input.value=String(j); input.required=true;
        label.append(input,document.createTextNode(" "+staffT(option)));
        field.append(label);
      });
      field.append(el("p",undefined,"academy-why"));
      form.append(field);
    });
    const submit=el("button",staffT("Check my answers"),"vs-primary");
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
        note.textContent=academyExplanation(ok,options[correct],why);
        note.dataset.result=ok?"correct":"retry";
      });
      const all=right===c.check.length;
      const saved=all && academyMarkComplete(c.id);
      result.textContent=staffT("{right} of {total} correct.",{right,total:c.check.length})+" "+(all?(saved?staffT("Course complete in this browser."):staffT("Course complete."))+" "+staffT("Training practice only, not a certification."):staffT("Review the notes and try again."));
    });
    return form;
  }

  // A deep link (#go=course:id) opens one course straight away.
  const wanted=typeof courseId==="string" && data.courses.find(c=>c.id===courseId);
  if(wanted) open(wanted,"learn"); else list();
}

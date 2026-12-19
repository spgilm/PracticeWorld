/** Home tools share the current tab's demo day. Only schedule templates can be saved here. */
const dayWorkspace = (() => {
  "use strict";
  const kit = globalThis.dayKit;
  const profiles=["Sun","Moon","Star"];
  const days=new Map();
  let active=profiles[0];
  const storageKey=()=> "practiceworld.schedule.v1."+active;
  const fresh=()=>({rows:kit.initial(),removed:[],view:"full"});
  function currentDay() {
    if(!days.has(active)) {
      let day=fresh();
      try {
        const raw=localStorage.getItem(storageKey());
        if(raw!==null) day=kit.restorePlan(raw);
      } catch {
        day.warning="Could not load this schedule. Using the starter activities.";
      }
      days.set(active,day);
    }
    return days.get(active);
  }

  /** A profile separates practice schedules and temporary AAC boards. No account or personal information. */
  function scheduleSettings(redraw) {
    const panel=el("details",undefined,"day-picker schedule-settings");
    const summary=el("summary");
    const label=el("label","Schedule profile","note-field");
    const select=el("select");
    for(const name of profiles) select.append(el("option",name));
    select.value=active;
    label.append(select);
    const feedback=el("p");
    feedback.setAttribute("aria-live","polite");
    const picker=el("div");
    function refresh(){
      picker.replaceChildren(activityPicker(redraw));
      summary.textContent="Schedule profile · "+active;
      feedback.textContent=currentDay().warning || "";
    }
    refresh();
    select.onchange=()=>{
      switchPracticeBoard(active,select.value);
      active=select.value;
      refresh();
      redraw();
      if(!feedback.textContent) feedback.textContent=active+" schedule selected.";
    };
    const actions=el("div",undefined,"day-actions");
    function persist(save) {
      const day=currentDay();
      try {
        if(save) localStorage.setItem(storageKey(),kit.savePlan(day.rows,day.view));
        else localStorage.removeItem(storageKey());
        delete day.warning;
        feedback.textContent=save?active+" schedule saved for next time.":"Saved "+active+" schedule deleted. Today's list stays open.";
      } catch {
        feedback.textContent="Storage unavailable. No saved changes. You can keep practicing.";
      }
    }
    actions.append(button("Save schedule",()=>persist(true)),button("Delete saved schedule",()=>persist(false)));
    panel.append(summary,label,el("p","Switching also changes the communication board. Anyone using this browser can open saved schedules. Save the activity order and view only. Done marks clear on reload."),actions,feedback);
    return {panel,picker,refresh};
  }

  /** One shared picker for the client and staff views. No game or note writes. */
  function activityPicker(redraw) {
    const day=currentDay();
    const picker=el("details",undefined,"day-picker");
    picker.append(el("summary","Choose activities"));
    const options=el("div");
    const feedback=el("p");
    feedback.setAttribute("aria-live","polite");
    for (const [id,label,kind] of kit.choices) {
      const item=el("label");
      const box=el("input");
      box.type="checkbox";
      box.checked=day.rows.some(row=>row.id===id);
      box.onchange=()=>{
        Object.assign(day,kit.includeActivity(day.rows,day.removed,id,box.checked));
        redraw();
        feedback.textContent=label+(box.checked?" added to My day.":" removed from My day.");
      };
      item.append(box,worldSticker(kind),el("span",label));
      options.append(item);
    }
    picker.append(options,feedback);
    return picker;
  }
  let attemptCount = 0, lastResult = null;

  /** Mount one native dialog per visit and release its contents on close. */
  function open(title) {
    const dialog = el("dialog",undefined,"pw-workspace");
    const heading = el("h2",title);
    heading.tabIndex = -1;
    dialog.setAttribute("aria-label",title);
    const header = el("div",undefined,"audio-tools-header");
    header.append(heading,dialogExit(dialog,"Close "+title));
    dialog.append(header);
    document.body.append(dialog);
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});
    dialog.showModal();
    heading.focus();
    return dialog;
  }

  function showDay(launch) {
    const dialog = open("My day");
    const list = el("div");
    const status = el("p");
    status.setAttribute("role","status");
    const views=el("div",undefined,"day-actions");
    views.setAttribute("role","group");
    views.setAttribute("aria-label","Schedule view");
    const controls=new Map();
    for(const [key,label] of [["full","Full schedule"],["pair","First / Then"],["focus","Daily focus"]]) {
      const control=button(label,()=>{currentDay().view=key; draw();});
      controls.set(key,control);
      views.append(control);
    }
    const settings=scheduleSettings(draw);
    dialog.append(views,button("Communication tools",()=>{
      dialog.close();
      document.getElementById("shared-aac-toggle").click();
    }),settings.panel,settings.picker,status,list);
    function draw() {
      const day=currentDay();
      const {rows,view}=day;
      const focused=view!=="full";
      const daily=view==="focus";
      for(const [key,control] of controls) control.setAttribute("aria-pressed",String(key===view));
      controls.get("full").textContent=focused?"Show full schedule":"Full schedule";
      list.replaceChildren();
      const {first,then,allDone}=kit.getFirstThenActivities(rows,{nextIncomplete:daily});
      status.textContent=!rows.length?"Choose activities to start your day.":allDone?"All done. You can undo any activity in the full schedule.":daily?"Showing up to two unfinished activities.":"Choose any activity or come back later.";
      for (const row of focused?[first,then].filter(Boolean):rows) {
        const group=el("section",undefined,"day-row");
        group.dataset.activity=row.id;
        group.setAttribute("aria-label",row.label);
        const prefix=daily?(row===first?"Now · ":"Next · "):focused?(row===first?"First · ":"Then · "):"";
        group.append(el("h3",prefix+row.label+(row.completed?" · Done":"")));
        const [, ,kind,tone]=kit.choices.find(([id])=>id===row.id);
        const start=worldQuickTile("Open "+row.label,()=>{dialog.close();launch(row.id);},kind,tone,row.id);
        const update=command=>{
          day.rows=kit.change(rows,row.id,command);
          draw();
          // Keep the user at the updated activity, or the new First when it advances.
          const item=[...list.children].find(node=>node.dataset.activity===row.id);
          const target=command==="toggle" && item ? item.querySelector(".day-actions button") :
            (command==="later" ? list.firstElementChild : item || list.firstElementChild)?.querySelector("button");
          (target || controls.get("full")).focus();
          status.textContent=row.label+(command==="later"?" moved to the end.":row.completed?" reopened.":" marked done.")+
            (day.rows.every(item=>item.completed)?" All done.":"");
        };
        const actions=el("div",undefined,"day-actions");
        actions.append(button(row.completed?"Undo":"Done",()=>update("toggle")));
        if(!row.completed && row!==rows.at(-1)) actions.append(button("Later",()=>update("later")));
        for (const action of actions.children) action.setAttribute("aria-describedby","day-"+row.id);
        group.querySelector("h3").id="day-"+row.id;
        group.append(start,actions);
        list.append(group);
      }
    }
    draw();
    dialog.append(button("Reset practice day",()=>{
      days.set(active,fresh());
      settings.refresh();
      draw();
      controls.get("full").focus();
      status.textContent="Practice day reset. Saved schedules are unchanged.";
    }));
  }

  function showStaff() {
    const dialog=open("Staff practice");
    dialog.append(el("p","Fictional examples only. Anyone using this tab can open this practice area. Quiz results clear on reload. Notes clear when you close it."));
    const module=kit.sampleModule;
    const result=el("p");
    result.setAttribute("role","status");
    const quiz=el("form");
    quiz.append(el("h3",module.title),el("p",module.instructions));
    module.questions.forEach((q,i)=>{
      const field=el("fieldset");
      field.append(el("legend",q.prompt));
      q.options.forEach((option,j)=>{
        const label=el("label"),input=el("input");
        input.type="radio"; input.name="q"+i; input.value=String(j); input.required=true;
        label.append(input,document.createTextNode(option));
        field.append(label);
      });
      quiz.append(field);
    });
    const submit=el("button","Check answers","primary");
    submit.type="submit";
    quiz.append(submit,result);
    function report() {
      const last=lastResult;
      if(last) result.textContent="Attempt "+attemptCount+" · "+last.correct+" of "+last.total+" correct. "+(last.passed?"Practice passed. No certification.":"Review the lesson and try again.");
    }
    report();
    quiz.onsubmit=event=>{
      event.preventDefault();
      const values=new FormData(quiz);
      lastResult=kit.grade(module.questions.map((_,i)=>Number(values.get("q"+i))));
      attemptCount++;
      report();
    };
    const notes=el("section"),history=el("ol");
    history.setAttribute("aria-live","polite");
    history.setAttribute("aria-label","Practice notes");
    notes.append(el("h3","Practice documentation"),el("p","Choose the source and the fictional event you want to record."));
    const source=el("select"),events=el("fieldset",undefined,"practice-events");
    function field(name,control) {
      const label=el("label",name,"note-field");
      label.append(control);
      return label;
    }
    for(const name of kit.sources)source.append(el("option",name));
    function loadExamples(){
      events.replaceChildren(el("legend","Practice event"));
      kit.examples[source.selectedIndex].forEach((name,index)=>{
        const row=el("label"),radio=el("input");
        radio.type="radio";
        radio.name="practice-event";
        radio.value=String(index);
        radio.checked=index===0;
        row.append(radio,el("span",name));
        events.append(row);
      });
    }
    source.onchange=loadExamples;
    loadExamples();
    notes.append(field("Information source",source),events,button("Record practice note",()=>{
      const note=kit.record(source.selectedIndex,Number(events.querySelector(":checked").value),new Date());
      history.prepend(el("li",note.source+" · "+note.text+" Recorded "+new Date(note.recordedAt).toLocaleTimeString()));
    }),history,button("Clear practice notes",()=>history.replaceChildren()));
    const plan=el("section");
    const sequence=el("ol");
    const position=el("p");
    position.setAttribute("role","status");
    plan.append(el("h3","Arrange My day"),el("p","Move activities up or down. Completion stays unchanged."),position,sequence);
    function arrange() {
      const day=currentDay();
      const {rows}=day;
      position.textContent=rows.length?"":"Choose activities to start the schedule.";
      sequence.replaceChildren();
      rows.forEach((row,index)=>{
        const line=el("li");
        const actions=el("div",undefined,"day-actions");
        for(const [step,label] of [[-1,"Move up"],[1,"Move down"]]) {
          const target=index+step;
          const move=button(label,()=>{
            day.rows=kit.moveActivity(rows,row.id,step);
            arrange();
            const line=sequence.children[target];
            const next=line.querySelector('[data-step="'+step+'"]:enabled') || line.querySelector("button:enabled");
            next.focus();
            position.textContent=row.label+" is now "+(target+1)+" of "+rows.length+".";
          });
          move.dataset.step=String(step);
          move.setAttribute("aria-label",label+" "+row.label);
          move.disabled=target<0 || target>=rows.length;
          actions.append(move);
        }
        line.append(el("span",row.label),actions);
        sequence.append(line);
      });
    }
    const settings=scheduleSettings(arrange);
    sequence.before(settings.panel,settings.picker);
    arrange();
    const pages={notes,quiz,plan};
    const bar=pageChoices("Staff tools",[["notes","Documentation"],["quiz","Training"],["plan","Schedule"]],"notes",key=>{
      for(const [id,node] of Object.entries(pages)) node.hidden=id!==key;
    });
    dialog.append(bar,notes,quiz,plan);
  }
  return {open,showDay,showStaff,profile:()=>active};
})();

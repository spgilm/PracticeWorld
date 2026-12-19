"use strict";

/** One question at a time. Closing the dialog discards all responses. */
function openLessons(audience) {
  const lessons=practiceLessons[audience];
  const dialog=dayWorkspace.open(audience==="student"?"Everyday lessons":"Staff lessons");
  dialog.classList.add("lessons");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div");
  const support=el("div",undefined,"lesson-support");
  support.append(button("Use communication tools",()=>document.getElementById("shared-aac-toggle").click()),
    button("Quiet space",openQuietSpace));
  dialog.append(page,support);

  let mode="topics";
  const firstCount=audience==="student"?4:6;
  function entriesFor(key){
    if(key==="stories") return rolePractice[audience];
    return key==="topics"?lessons.slice(0,firstCount):lessons.slice(firstCount);
  }
  function menu(previous) {
    stopSpeech();
    const list=el("div");
    const bar=pageChoices("Lesson type",[["topics","Short lessons"],["more",audience==="student"?"Daily living":"Workplace safety"],["stories","Try a scenario"]],mode,key=>{
      mode=key;
      const stories=key==="stories";
      list.replaceChildren(el("p",stories?"Choose what happens next. You can go back and try another choice.":"Pick a topic. Take your time. You can stop at any point."));
      for(const lesson of entriesFor(key)) {
        const entry=button(lesson.title,()=>stories?play(lesson,[E.begin(lesson)]):show(lesson,0),"lesson-entry");
        entry.prepend(toolIcon(lesson.emergency?"heart":lesson.art));
        list.append(entry);
      }
    });
    page.replaceChildren(bar,list);
    if(previous) {
      const entries=entriesFor(mode);
      list.querySelectorAll("button")[entries.indexOf(previous)].focus();
    }
  }

  function readingControls(text) {
    const audio=el("div",undefined,"day-actions");
    audio.append(button("Read aloud",()=>practiceAudio.readText(text())),button("Stop reading",stopSpeech));
    return audio;
  }

  /** Keep prior immutable states only while this branch is on screen. */
  function play(story,path) {
    stopSpeech();
    const state=path.at(-1);
    const node=story.nodes[state.node];
    const last=state.history.at(-1);
    const heading=el("h3",story.title+(node.end?" · Outcome":" · Choice "+path.length));
    heading.tabIndex=-1;
    page.replaceChildren(heading);
    if(last) page.append(el("p",last.feedback,"lesson-feedback"));
    page.append(el("p",node.text,"lesson-question"),readingControls(()=>
      [last?.feedback,node.text,...(node.choices || []).map(c=>c.label)].filter(Boolean).join(". ")));
    if(node.end) {
      const review=el("details");
      review.append(el("summary","Review my choices"));
      const steps=el("ol");
      for(const item of state.history) {
        const line=el("li");
        line.append(el("strong",item.label),el("p",item.feedback));
        steps.append(line);
      }
      review.append(steps);
      page.append(review,button("Start over",()=>play(story,[E.begin(story)])));
    } else {
      node.choices.forEach((choice,index)=>{
        page.append(button(choice.label,()=>play(story,[...path,E.select(story,state,index)]),"lesson-answer"));
      });
    }
    if(last) page.append(button("Try another choice",()=>play(story,path.slice(0,-1))));
    page.append(button("Back to topics",()=>menu(story)));
    heading.focus();
    dialog.scrollTop=0;
  }

  function show(lesson,index) {
    stopSpeech();
    const [prompt,options,correct,why]=lesson.steps[index];
    const last=index===lesson.steps.length-1;
    const heading=el("h3",lesson.title+" · "+(index+1)+" of "+lesson.steps.length);
    heading.tabIndex=-1;
    page.replaceChildren(heading);
    const warning=lesson.emergency?"U.S. practice only. In an emergency call 911. This is not certification or a substitute for hands-on training.":"";
    if(warning) page.append(el("p",warning,"lesson-warning"));
    const question=el("p",prompt,"lesson-question");
    const feedback=el("p",undefined,"lesson-feedback");
    feedback.setAttribute("role","status");
    const audio=readingControls(()=>[warning,prompt,...options,feedback.textContent].filter(Boolean).join(". "));
    const choices=el("div");
    const next=button(last?"Finish lesson":"Next question",()=>last?finish(lesson):show(lesson,index+1),"primary");
    next.hidden=true;
    options.forEach((option,i)=>{
      const answer=button(option,()=>{
        stopSpeech();
        const match=i===correct;
        feedback.textContent=(match?"Yes. ":"Try again. ")+why;
        next.hidden=!match;
        for(const item of choices.children) item.removeAttribute("data-answer");
        answer.dataset.answer=match?"correct":"retry";
        feedback.scrollIntoView({block:"nearest"});
      },"lesson-answer");
      choices.append(answer);
    });
    page.append(question,audio,choices,feedback,next,button("Back to topics",()=>menu(lesson)));
    if(lesson.refs) {
      const sources=el("details");
      sources.append(el("summary","Learning resources"));
      for(const key of lesson.refs) {
        const [name,url]=practiceLessons.references[key];
        const link=el("a",name+" (opens new tab)");
        link.href=url;
        link.target="_blank";
        link.rel="noopener noreferrer";
        sources.append(link);
      }
      page.append(sources);
    }
    heading.focus();
    dialog.scrollTop=0;
  }

  function finish(lesson) {
    stopSpeech();
    const heading=el("h3","Lesson complete");
    heading.tabIndex=-1;
    const review=el("ul");
    for(const step of lesson.steps) review.append(el("li",step[3]));
    page.replaceChildren(heading,el("p",lesson.title),review);
    if(lesson.emergency) page.append(el("p","Practice only. Arrange hands-on training with a qualified instructor. Review your workplace emergency plan and age-specific procedures."));
    page.append(button("Practice again",()=>show(lesson,0)),button("Back to topics",()=>menu(lesson)));
    heading.focus();
    dialog.scrollTop=0;
  }
  menu();
}

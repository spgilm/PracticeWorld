"use strict";

/** One question at a time. Closing the dialog discards all responses. */
function openLessons(audience) {
  const lessons=practiceLessons[audience];
  const dialog=dayWorkspace.open(audience==="student"?"Everyday lessons":"Staff lessons");
  dialog.classList.add("lessons");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div");
  dialog.append(page);

  function menu(previous) {
    stopSpeech();
    page.replaceChildren(el("p","Pick a topic. Take your time. You can stop at any point."));
    for(const lesson of lessons) {
      const entry=button(lesson.title,()=>show(lesson,0),"lesson-entry");
      entry.prepend(worldSticker(lesson.art));
      page.append(entry);
      if(previous===lesson) entry.focus();
    }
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
    const audio=el("div",undefined,"day-actions");
    audio.append(button("Read aloud",()=>practiceAudio.readText([warning,prompt,...options,feedback.textContent].filter(Boolean).join(". "))),
      button("Stop reading",stopSpeech));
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

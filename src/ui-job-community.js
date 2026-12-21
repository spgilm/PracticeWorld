/** Work and community practice dialog: choose a group, play a scenario with people in the scene,
 * review choices and retry any step. Nothing is saved; closing the dialog discards progress. */
"use strict";
/**
 * Open the work and community practice dialog.
 * @param {string} [storyId] Optional "skill-…" or bare id to open a scenario directly (from My day).
 * @returns {void} Mounts a native dialog owned by dayWorkspace.open.
 */
function openSkillsPractice(storyId) {
  const data=globalThis.jobCommunity;
  const E=globalThis.practiceEngine;
  const dialog=dayWorkspace.open("Work and community practice");
  dialog.classList.add("lessons","skills-practice");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div");
  const support=el("div",undefined,"lesson-support");
  support.append(button("Use communication tools",()=>document.getElementById("shared-aac-toggle").click()),
    button("Quiet space",openQuietSpace));
  dialog.append(page,support);
  const wanted=storyId && data.stories.find(s=>s.id===storyId || s.id==="skill-"+storyId);
  let group=wanted?.group || data.groups[0][0];
  const tracks=data.tracks||[];
  const isTrack=id=>tracks.some(track=>track[0]===id);

  function entries(items,key) {
    const inGroup=data.stories.filter(s=>s.group===key);
    for(const story of (globalThis.interestTags?interestTags.rank(inGroup,interestTags.load()):inGroup)) {
      const entry=button(story.title,()=>play(story,[E.begin(story)]),"lesson-entry");
      entry.dataset.story=story.id;
      entry.prepend(sceneWithPeople(story.setting,"practice-thumbnail",story.cast));
      items.append(entry);
    }
  }
  /** Job tracks: pick a kind of job, then practice its routine in My day and its stories here. */
  function showTracks(items) {
    const heading=el("h3","Job tracks");
    heading.tabIndex=-1;
    items.replaceChildren(heading,el("p","Pick a kind of job. Each track has a work routine and three stories."));
    for(const [id,title,,,setting,cast] of tracks) {
      const entry=button(title,()=>{ group=id; showTrack(items,id); items.querySelector("h3").focus(); },"lesson-entry track-entry");
      entry.dataset.track=id;
      entry.prepend(sceneWithPeople(setting,"practice-thumbnail",cast));
      items.append(entry);
    }
  }
  function showTrack(items,id) {
    const [,title,goal,routine]=tracks.find(track=>track[0]===id);
    const activity=globalThis.dayKit.find(routine);
    const heading=el("h3",title);
    heading.tabIndex=-1;
    const routineBox=el("div",undefined,"track-routine");
    routineBox.append(el("p","Work routine: "+activity.label+" ("+activity.steps.length+" steps)"),
      button("Add to My day and see the steps",()=>{ dialog.close(); dayWorkspace.addToDay(routine,true); }));
    items.replaceChildren(heading,el("p",goal),routineBox);
    entries(items,id);
    items.append(button("All job tracks",()=>{ group="tracks"; showTracks(items); items.querySelector("h3").focus(); },"track-back"));
  }
  function fill(items,key) {
    if(key==="tracks") return showTracks(items);
    if(isTrack(key)) return showTrack(items,key);
    const [,title,goal]=data.groups.find(([id])=>id===key);
    const heading=el("h3",title);
    heading.tabIndex=-1;
    items.replaceChildren(heading,el("p",goal));
    entries(items,key);
  }

  let shown=false;
  function list(previous) {
    stopSpeech();
    const items=el("div"), wantedGroup=group;
    const bar=pageChoices("Practice group",[...data.groups.map(([id,title])=>[id,title]),...(tracks.length?[["tracks","Job tracks"]]:[])],isTrack(group)?"tracks":group,key=>{
      group=key;
      fill(items,key);
    });
    if(isTrack(wantedGroup)) { group=wantedGroup; fill(items,wantedGroup); }
    bar.classList.add("skills-groups");
    page.replaceChildren(bar,items);
    // The first time, stay on the dialog title so the practice groups are in view.
    const top=!shown && dialog.querySelector("h2");
    shown=true;
    (previous && items.querySelector('[data-story="'+previous.id+'"]') || top || items.querySelector("h3")).focus();
  }

  function review(story,path) {
    const box=el("details");
    box.append(el("summary","Review my choices"));
    const steps=el("ol");
    path.at(-1).history.forEach((item,i)=>{
      const line=el("li");
      line.append(el("p",story.nodes[path[i].node].text),el("strong",item.label),el("p",item.feedback),
        button("Retry choice "+(i+1),()=>play(story,path.slice(0,i+1))));
      steps.append(line);
    });
    box.append(steps);
    return box;
  }

  /** Previous immutable states stay in memory only while the story is open. */
  function play(story,path) {
    stopSpeech();
    const state=path.at(-1);
    const node=story.nodes[state.node];
    const last=state.history.at(-1);
    const heading=el("h3",story.title+(node.end?" · Outcome":" · Choice "+path.length));
    heading.tabIndex=-1;
    page.replaceChildren(heading,sceneWithPeople(story.setting,"role-scene",story.cast),path.length===1?photoPack.figure(story.setting):"",el("p",story.card,"practice-card"));
    if(last) page.append(el("p",last.feedback,"lesson-feedback"));
    const shown=globalThis.readingLevel?readingLevel.nodeText(node,readingLevel.current()):node.text;
    page.append(el("p",shown,node.end?"lesson-outcome":"lesson-prompt"));
    const audio=el("div",undefined,"day-actions");
    audio.append(button("Read aloud",()=>readWithHighlight(page.querySelector(".lesson-prompt,.lesson-outcome"),shown,async()=>{
        // The recorded voice when this story has one, otherwise the device's voice.
        const lines=last?[last.feedback,shown]:[shown];
        if(!(await storyVoice.read(story.id,lines))) practiceAudio.readText(lines.join(" "));
      })),
      button("Stop reading",stopSpeech));
    page.append(audio);
    if(!node.end) {
      page.append(globalThis.readingLevel?readingLevel.choiceButtons(node,index=>play(story,[...path,E.select(story,state,index)])):(()=>{
        const choices=el("div",undefined,"lesson-choices");
        node.choices.forEach((option,index)=>choices.append(button(option.label,()=>play(story,[...path,E.select(story,state,index)]),"lesson-answer")));
        return choices; })());
    } else {
      page.append(review(story,path));
      globalThis.practiceEvents?.emit("story-ended",{id:story.id,group:story.group});
      // Volunteering counts as experience: offer to put it on the resume.
      const role=globalThis.resumeKit?.volunteerRoles?.[story.id];
      if(role) page.append(button("Add this volunteering to my resume",()=>{ resumeKit.save(resumeKit.addVolunteer(resumeKit.load(),...role)); announce("Added to your resume: "+role[1]+" at "+role[0]+"."); },"vs-primary resume-add"));
    }
    const nav=el("div",undefined,"day-actions");
    if(path.length>1) nav.append(button("Go back one step",()=>play(story,path.slice(0,-1))));
    if(node.end) nav.append(button("Try it again",()=>play(story,[E.begin(story)])));
    nav.append(button("Back to scenarios",()=>list(story)));
    page.append(nav);
    heading.focus();
  }

  if(wanted) play(wanted,[E.begin(wanted)]);
  else list();
}

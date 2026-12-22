/** Five everyday paths, and words a screen reader should say on each (roadmap item 192). Key words only: every reader words things its own way. */
module.exports=[
  {name:"Home",open:()=>{},press:14,words:["practiceworld","heading","home"]},
  {name:"A story",open:()=>openSkillsPractice("skill-first-day"),press:10,words:["first day","button"]},
  {name:"A pop-up window",open:()=>openStickerBook(),press:8,words:["sticker"]},
  {name:"My day",open:()=>dayWorkspace.openMyDay(),press:14,words:["my day"]},
  {name:"Talk board",open:()=>openTalkBoard(),press:10,words:["talk","button"]}
];

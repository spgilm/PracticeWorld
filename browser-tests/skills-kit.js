/** Opens one practice group in "Work and community practice": its part of life first, then the group. */
async function group(dialog,name){
  const part=await dialog.evaluate((_,name)=>{
    const id=name==="Job tracks"?"tracks":jobCommunity.groups.find(g=>g[1]===name)[0];
    return jobCommunity.sections.find(s=>s[2].includes(id))[1];
  },name);
  // On a phone the topics are in a fold when someone came for one of them.
  const fold=dialog.locator(".story-topics:not([open])>summary"); if(await fold.count()) await fold.click();
  await dialog.getByRole("group",{name:"Part of life"}).getByRole("button",{name:part,exact:true}).click();
  const row=dialog.getByRole("group",{name:"Practice group"});
  if(await row.isVisible()) await row.getByRole("button",{name,exact:true}).click();
}
module.exports={group};

/** academy-kit.js — Opens a Staff academy tool. Tools have their own page beside the courses. */
const tool=async(dialog,name)=>{
  const target=dialog.getByRole("button",{name,exact:true});
  if(!(await target.isVisible())) await dialog.locator('.page-choices button[data-page="tools"]').click();
  await target.click();
};
/** Unfolds the line that holds the language and state. */
const setup=async dialog=>{ if(!(await dialog.locator(".academy-setup").evaluate(d=>d.open))) await dialog.locator(".academy-setup summary").click(); };
module.exports={tool,setup};

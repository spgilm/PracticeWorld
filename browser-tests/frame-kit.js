/** Opens Settings with every group unfolded, for tests that change one of them. */
const openSettings=async page=>{
  await page.getByRole("button",{name:"Settings",exact:true}).click();
  await page.evaluate(()=>document.querySelectorAll("#play-preferences>details").forEach(d=>{ d.open=true; }));
};
/** Opens See more on a page of the main menu, so everything on the page can be pressed. */
const seeMore=async page=>{
  const box=page.locator("#screen .page-more");
  if(await box.getAttribute("open")===null) await box.locator(":scope>summary").click();
};
module.exports={openSettings,seeMore};

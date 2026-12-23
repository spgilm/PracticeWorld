/** Opens Settings with every group unfolded, for tests that change one of them. */
const openSettings=async page=>{
  await page.getByRole("button",{name:"Settings",exact:true}).click();
  await page.evaluate(()=>document.querySelectorAll("#play-preferences>details").forEach(d=>{ d.open=true; }));
};
module.exports={openSettings};

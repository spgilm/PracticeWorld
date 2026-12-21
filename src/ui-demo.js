/** ui-demo.js — Starts and leaves demo mode, and shows the "Demo data" banner while it is on. */
function demoReload(){ location.replace(location.pathname+location.search); }
function startDemo(){
  try { if(demoMode.start(localStorage)) demoReload(); else announce("The demo is already on."); }
  catch { announce("This browser is not saving right now, so the demo can't start."); }
}
function leaveDemo(){
  try { demoMode.leave(localStorage); } catch { /* nothing saved */ }
  demoReload();
}
function showDemoBanner(){
  if(document.querySelector(".demo-banner")) return;
  let on=false; try { on=demoMode.active(localStorage); } catch {}
  document.body.classList.toggle("demo-on",on);
  if(!on) return;
  const bar=el("section",undefined,"demo-banner");
  bar.setAttribute("aria-label","Demo data");
  const text=el("p");
  text.append(el("strong","Demo data. "),document.createTextNode("You're exploring Avery, a sample person. Your own data is set aside and comes back when you leave."));
  const leave=button("Leave demo",leaveDemo,"demo-leave");
  bar.append(text,leave);
  document.querySelector("header")?.before(bar);
}
// The page reloads on start and leave, so the label set at load time stays right.
(()=>{ let on=false; try { on=demoMode.active(localStorage); } catch {}
  practiceSettings.register({id:"demo",label:on?"Leave demo":"Explore with sample data",type:"action",run:on?leaveDemo:startDemo}); })();

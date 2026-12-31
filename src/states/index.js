/** State rules index. The Staff academy picker reads this list; each state's rules (src/states/<code>.js)
 * and translations (src/states/<code>-lang.js) load only when someone picks that state.
 * Regions follow the U.S. Census Bureau's four regions. */
const stateRules=(()=>{
 "use strict";
 const TOTAL=51;
 const regions=["Northeast","Midwest","South","West"];
 /** States with rules so far: code, name, region and the date the rules were last checked. */
 const list=[
  {code:"CT",name:"Connecticut",region:"Northeast",checked:"2026-12-20"},
  {code:"MA",name:"Massachusetts",region:"Northeast",checked:"2026-12-20"},
  {code:"ME",name:"Maine",region:"Northeast",checked:"2026-12-21"},
  {code:"NH",name:"New Hampshire",region:"Northeast",checked:"2026-12-20"},
  {code:"NJ",name:"New Jersey",region:"Northeast",checked:"2026-12-21"},
  {code:"NY",name:"New York",region:"Northeast",checked:"2026-12-20"},
  {code:"PA",name:"Pennsylvania",region:"Northeast",checked:"2026-12-21"},
  {code:"RI",name:"Rhode Island",region:"Northeast",checked:"2026-12-20"},
  {code:"VT",name:"Vermont",region:"Northeast",checked:"2026-12-22"},
  {code:"DE",name:"Delaware",region:"South",checked:"2026-12-22"},
  {code:"DC",name:"District of Columbia",region:"South",checked:"2026-12-21"},
  {code:"FL",name:"Florida",region:"South",checked:"2026-12-21"},
  {code:"GA",name:"Georgia",region:"South",checked:"2026-12-21"},
  {code:"MD",name:"Maryland",region:"South",checked:"2026-12-21"},
  {code:"NC",name:"North Carolina",region:"South",checked:"2026-12-21"},
  {code:"SC",name:"South Carolina",region:"South",checked:"2026-12-21"},
  {code:"VA",name:"Virginia",region:"South",checked:"2026-12-21"},
  {code:"WV",name:"West Virginia",region:"South",checked:"2026-12-21"},
  {code:"AL",name:"Alabama",region:"South",checked:"2026-12-21"},
  {code:"MS",name:"Mississippi",region:"South",checked:"2026-12-21"},
  {code:"TN",name:"Tennessee",region:"South",checked:"2026-12-21"},
  {code:"KY",name:"Kentucky",region:"South",checked:"2026-12-21"},
  {code:"AR",name:"Arkansas",region:"South",checked:"2026-12-21"},
  {code:"LA",name:"Louisiana",region:"South",checked:"2026-12-21"},
  {code:"TX",name:"Texas",region:"South",checked:"2026-12-21"},
  {code:"OK",name:"Oklahoma",region:"South",checked:"2026-12-21"},
  {code:"OH",name:"Ohio",region:"Midwest",checked:"2026-12-21"},
  {code:"MI",name:"Michigan",region:"Midwest",checked:"2026-12-22"},
  {code:"IN",name:"Indiana",region:"Midwest",checked:"2026-12-22"},
  {code:"IL",name:"Illinois",region:"Midwest",checked:"2026-12-22"},
  {code:"WI",name:"Wisconsin",region:"Midwest",checked:"2026-12-21"},
  {code:"MN",name:"Minnesota",region:"Midwest",checked:"2026-12-21"},
  {code:"IA",name:"Iowa",region:"Midwest",checked:"2026-12-21"},
  {code:"MO",name:"Missouri",region:"Midwest",checked:"2026-12-22"},
  {code:"ND",name:"North Dakota",region:"Midwest",checked:"2026-12-22"},
  {code:"SD",name:"South Dakota",region:"Midwest",checked:"2026-12-21"},
  {code:"NE",name:"Nebraska",region:"Midwest",checked:"2026-12-22"},
  {code:"KS",name:"Kansas",region:"Midwest",checked:"2026-12-22"},
  {code:"MT",name:"Montana",region:"West",checked:"2026-12-22"},
  {code:"WY",name:"Wyoming",region:"West",checked:"2026-12-21"},
  {code:"CO",name:"Colorado",region:"West",checked:"2026-12-21"},
  {code:"UT",name:"Utah",region:"West",checked:"2026-12-21"},
  {code:"ID",name:"Idaho",region:"West",checked:"2026-12-21"},
  {code:"NM",name:"New Mexico",region:"West",checked:"2026-12-22"},
  {code:"AZ",name:"Arizona",region:"West",checked:"2026-12-22"},
  {code:"NV",name:"Nevada",region:"West",checked:"2026-12-22"},
  {code:"CA",name:"California",region:"West",checked:"2026-12-21"},
  {code:"OR",name:"Oregon",region:"West",checked:"2026-12-21"},
  {code:"WA",name:"Washington",region:"West",checked:"2026-12-22"},
  {code:"AK",name:"Alaska",region:"West",checked:"2026-12-21"},
  {code:"HI",name:"Hawaii",region:"West",checked:"2026-12-22"}
 ];
 const loaded={}, refs={}, whole=new Set();
 /** Called by each state file. */
 function register(state){
  loaded[state.code]=state;
  Object.assign(refs,state.refs);
  if(typeof staffAcademy!=="undefined") Object.assign(staffAcademy.sources,state.refs);
 }
 const known=code=>list.some(s=>s.code===code);
 /**
  * Load a state's rules and translations. Resolves to the state, or null for an unknown code. The rules arrive a moment before their
  * translation, so a state only counts as whole when both are here. When the translation can't come, the rules still show, in English.
  */
 function load(code){
  if(whole.has(code)||!known(code)||!globalThis.practiceLoader) return Promise.resolve(loaded[code]||null);
  const file=end=>practiceLoader.loadScript("src/states/"+code+end);
  return file(".js").then(()=>file("-lang.js")).then(()=>{ whole.add(code); },error=>{ if(!loaded[code]) throw error; }).then(()=>loaded[code]||null);
 }
 /** States grouped by region, filtered by a search word. */
 function grouped(query=""){
  const q=String(query).trim().toLowerCase();
  return regions.map(region=>[region,list.filter(s=>s.region===region&&(!q||s.name.toLowerCase().includes(q)||s.code.toLowerCase()===q)).sort((a,b)=>a.name.localeCompare(b.name))]).filter(([,states])=>states.length);
 }
 const api={TOTAL,regions,list,loaded,refs,register,known,load,grouped};
 globalThis.stateRules=api;
 if(typeof module!=="undefined"&&module.exports){ module.exports=api; for(const s of list){ require("./"+s.code+".js"); whole.add(s.code); } }
 return api;
})();

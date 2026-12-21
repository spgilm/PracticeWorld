/** Kentucky: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"KY",name:"Kentucky",checked:"2026-12-21",
 refs:{
  kyAPS:["Kentucky CHFS · Adult Protection Branch","https://www.chfs.ky.gov/agencies/dcbs/dpp/apb/Pages/default.aspx"],
  kyKids:["Kentucky CHFS · Division of Protection and Permanency","https://www.chfs.ky.gov/agencies/dcbs/dpp/Pages/default.aspx"],
  kyIR:["Kentucky CHFS · Waiver incident reporting guide (PDF)","https://www.chfs.ky.gov/agencies/dms/dca/Documents/irinstructionalguide.pdf"],
  kySCL:["907 KAR 12:010 · Supports for Community Living waiver","https://www.law.cornell.edu/regulations/kentucky/907-KAR-12-010"]
 },
 rules:{
  abuse:[
   "Anyone who suspects that an adult has been abused, neglected or exploited must report it. Call 1-877-597-2331 (1-877-KYSAFE1). The same number takes reports about children.",
   "The online form is only for situations that are not urgent. It is read on weekdays, 8 a.m. to 4:30 p.m. Eastern time.",
   "In an emergency, call 911 first."],
  incidents:[
   "Critical incidents are reported in the state’s MWMA system the same day during business hours, or the next business day if they happen after hours.",
   "Non-critical incidents are reported within 24 hours.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In the Supports for Community Living waiver, staff without a nursing license need training from a registered nurse, using a state-approved course, and a documented skills check (907 KAR 12:010).",
   "Write down every medication given, with the date, the time and your initials."]
 },
 sources:{abuse:["kyAPS","kyKids"],incidents:["kyIR"],medication:["kySCL"]}
});

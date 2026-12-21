/** Wisconsin: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"WI",name:"Wisconsin",checked:"2026-12-21",
 refs:{
  wiAPS:["Wisconsin DHS · Adult Protective Services","https://www.dhs.wisconsin.gov/aps/index.htm"],
  wiKids:["Wisconsin DCF · Report child abuse or neglect","https://dcf.wisconsin.gov/reportabuse"],
  wiReports:["Wis. Admin. Code DHS 83.12 · Reports from residential facilities","https://docs.legis.wisconsin.gov/code/admin_code/dhs/030/83/ii/12"],
  wiMeds:["Wis. Admin. Code DHS 83.20 · Required training","https://docs.legis.wisconsin.gov/code/admin_code/dhs/030/83/iv/20"]
 },
 rules:{
  abuse:[
   "Adults: call the county’s adult protective services helpline. Every county has its own unit.",
   "Children: call the county or tribe where the child or the child’s family lives.",
   "Keep your county’s number, including the one for nights and weekends, where every shift can find it.",
   "In an emergency, call 911 first."],
  incidents:[
   "In a community-based residential facility, send a written report to the state within 3 working days for events such as a resident whose whereabouts are unknown (DHS 83.12).",
   "A death that may be linked to a restraint, a psychotropic medication or suicide is reported within 24 hours.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In these facilities, staff must finish approved medication administration training before they give medication or help with it (DHS 83.20).",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["wiAPS","wiKids"],incidents:["wiReports"],medication:["wiMeds"]}
});

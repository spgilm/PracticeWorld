/** Idaho: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"ID",name:"Idaho",checked:"2026-12-21",
 refs:{
  idAPS:["Idaho Commission on Aging · Area offices and Adult Protective Services","https://aging.idaho.gov/"],
  idOnline:["Idaho Commission on Aging · Online reporting for mandated reporters","https://aging.idaho.gov/apsreport"],
  idKids:["Idaho DHW · Report child abuse","https://healthandwelfare.idaho.gov/services-programs/children-families-older-adults/child-and-family-services-and-foster-care-3"],
  idRule:["IDAPA 16.04.17.404 · Reports in residential habilitation agencies","https://www.law.cornell.edu/regulations/idaho/IDAPA-16.04.17.404"],
  idMeds:["IDAPA 16.04.17.302 · Agency medication standards","https://www.law.cornell.edu/regulations/idaho/IDAPA-16.04.17.302"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: report to Adult Protective Services through the area agency on aging for the person’s county. Mandated reporters can also report online, 24 hours a day, at aging.idaho.gov/apsreport.",
   "Children: everyone in Idaho must report. Call 1-855-552-5437 (855-552-KIDS).",
   "In an emergency, call 911 first."],
  incidents:[
   "In residential habilitation agencies, staff report mistreatment, abuse, neglect, exploitation and unexplained injuries to the administrator, adult protection and law enforcement (IDAPA 16.04.17.404).",
   "The guardian is told about significant incidents within 24 hours.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Agencies that help with medication must use qualified, fully trained staff and keep proof of the training (IDAPA 16.04.17.302).",
   "Give medication only if your agency has trained you for it and authorized you."]
 },
 sources:{abuse:["idAPS","idOnline","idKids"],incidents:["idRule"],medication:["idMeds"]}
});

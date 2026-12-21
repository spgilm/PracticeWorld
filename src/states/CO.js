/** Colorado: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"CO",name:"Colorado",checked:"2026-12-21",
 refs:{
  coAPS:["Colorado CDHS · Adult Protective Services","https://cdhs.colorado.gov/aps"],
  coKids:["CO4Kids · Colorado Child Abuse and Neglect Hotline","https://co4kids.org/"],
  coIncident:["10 CCR 2505-10-8.7411 · Incident reporting","https://www.law.cornell.edu/regulations/colorado/10-CCR-2505-10-8.7411"],
  coQMAP:["Colorado CDPHE · Qualified medication administration personnel","https://cdphe.colorado.gov/health-facilities/medication-administration/qmap"]
 },
 rules:{
  abuse:[
   "Adults: call the intake number of the county where the adult lives. The state website lists every county.",
   "Children: call the child abuse hotline at 1-844-264-5437 (844-CO-4-KIDS), 24 hours a day.",
   "Keep your county’s number, including the one for nights and weekends, where every shift can find it.",
   "In an emergency, call 911 first."],
  incidents:[
   "Critical incidents go to the case manager within 24 hours of discovery. All other incidents are due within 2 business days (10 CCR 2505-10-8.7411).",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication only after passing the class and test for Qualified Medication Administration Personnel (QMAP).",
   "QMAP is not a license. It does not let you make medical judgments about a person."]
 },
 sources:{abuse:["coAPS","coKids"],incidents:["coIncident"],medication:["coQMAP"]}
});

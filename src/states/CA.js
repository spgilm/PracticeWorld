/** California: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"CA",name:"California",checked:"2026-12-21",
 refs:{
  caAPS:["California CDSS · Adult Protective Services","https://www.cdss.ca.gov/adult-protective-services"],
  caKids:["California CDSS · Report child abuse, county numbers","https://www.cdss.ca.gov/reporting/report-abuse/child-protective-services/report-child-abuse"],
  caSIR:["17 CCR § 54327 · Special incident reports","https://www.law.cornell.edu/regulations/california/17-CCR-54327"],
  caMeds:["22 CCR § 80075 · Help with medication in community care homes","https://www.law.cornell.edu/regulations/california/22-CCR-80075"]
 },
 rules:{
  abuse:[
   "Adults: call 1-833-401-0832, 24 hours a day, 7 days a week, and enter the person’s 5-digit zip code to reach the county’s Adult Protective Services.",
   "Children: call the county’s 24-hour child abuse hotline. The state website lists every county.",
   "Keep your county’s number, including the one for nights and weekends, where every shift can find it.",
   "In an emergency, call 911 first."],
  incidents:[
   "Regional center providers report a special incident to the regional center immediately, and no later than 24 hours. The written report is due within 48 hours of the incident (17 CCR § 54327).",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In licensed community care homes, staff help people take their own medication. Staff may not force it, hide it in food, or give injections (22 CCR § 80075).",
   "A person has the right to refuse medication. Write it down and tell your supervisor."]
 },
 sources:{abuse:["caAPS","caKids"],incidents:["caSIR"],medication:["caMeds"]}
});

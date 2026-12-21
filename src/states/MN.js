/** Minnesota: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"MN",name:"Minnesota",checked:"2026-12-21",
 refs:{
  mnMAARC:["Minnesota DHS · Adult protection and MAARC","https://mn.gov/dhs/disability-aging/adult-protection/"],
  mnAdult:["Minn. Stat. § 626.557 · Reporting maltreatment of vulnerable adults","https://www.revisor.mn.gov/statutes/cite/626.557"],
  mnChild:["Minn. Stat. § 260E.06 · Reporting maltreatment of a child","https://www.revisor.mn.gov/statutes/cite/260E.06"],
  mnIncident:["Minn. Stat. § 245D.06 · Incident response and reporting","https://www.revisor.mn.gov/statutes/cite/245D.06"],
  mnMeds:["Minn. Stat. § 245D.09 · Staffing standards and medication training","https://www.revisor.mn.gov/statutes/cite/245D.09"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: mandated reporters call the Minnesota Adult Abuse Reporting Center (MAARC) immediately at 1-844-880-1574, 24 hours a day, 7 days a week.",
   "Children: report immediately to the local child welfare agency, the police or the county sheriff.",
   "In an emergency, call 911 first."],
  incidents:[
   "Licensed providers tell the person’s legal representative and case manager within 24 hours of an incident, or of learning about it (§ 245D.06).",
   "A death or serious injury is also reported to the state ombudsman within 24 hours.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license may set up or give medication only after finishing medication training and an observed skills check (§ 245D.09).",
   "Learn the medication steps written for each person before you help them."]
 },
 sources:{abuse:["mnMAARC","mnAdult","mnChild"],incidents:["mnIncident"],medication:["mnMeds"]}
});

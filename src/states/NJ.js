/** New Jersey: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NJ",name:"New Jersey",checked:"2026-12-21",
 refs:{
  njDDD:["NJ DDD · Report abuse","https://www.nj.gov/humanservices/ddd/report-abuse/index.shtml"],
  njFAQ:["NJ DDD · Reporting suspected abuse, neglect or exploitation (PDF)","https://nj.gov/humanservices/ddd/documents/reporting-abuse-of-individual-with-developmental-disability.pdf"],
  njAPS:["NJ DHS · County Adult Protective Services offices","https://www.nj.gov/humanservices/doas/services/a-k/aps/offices.shtml"],
  njAPSline:["NJ OPIA · Overview of Adult Protective Services (PDF)","https://www.nj.gov/humanservices/opia/documents/Overview%20of%20APS%209.30.2026.pdf"],
  njKids:["NJ Disabilities · Legal and advocacy resources","https://www.nj.gov/disabilities/employment-independent-living/legal-advocacy-resources"],
  njIR:["NJ DDD · Incident reporting guide (PDF)","https://nj.gov/humanservices/ddd/assets/documents/providers/incident-reporting-guide.pdf"],
  njIRpage:["NJ DDD · Incident reporting","https://www.nj.gov/humanservices/ddd/providers/staterequirements/incidentreporting/index.shtml"],
  njMeds:["N.J.A.C. 10:44A-2.7 · Staff training","https://www.law.cornell.edu/regulations/new-jersey/N-J-A-C-10-44A-2-7"],
  njTube:["NJ Office of Licensing · Medical procedures training bulletin (PDF)","https://nj.gov/humanservices/ool/documents/OOL%20Bulletin%20-7%2031%2018%20-%20Medical%20Procedures%20Training.pdf"]
 },
 rules:{
  abuse:[
   "Abuse, neglect or exploitation of an adult 18 or older with a developmental disability: call the DDD Abuse Hotline at 1-800-832-9173, then press 1. It is open 24 hours a day, 365 days a year.",
   "You can report without giving your name. Retaliation by a provider can also be reported to the same hotline.",
   "Other adults 18 and over living in the community: call county Adult Protective Services, or the statewide line 1-855-835-5277 (855-TELL-APS).",
   "Children under 18: call the DCF child abuse hotline at 1-877-652-2873 (1-877-NJ-ABUSE).",
   "In an emergency, call 911 first."],
  incidents:[
   "Providers report unusual incidents to DDD (Division Circular 14) and must tell guardians, in person or by phone, within two hours of any incident.",
   "Not calling 911 in a life-threatening emergency is itself a reportable incident.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In licensed community residences, staff must finish medication training and show they can do it safely before giving any medication (N.J.A.C. 10:44A-2.7).",
   "Staff who give medication must show competency again every year.",
   "Medication through a feeding tube is given only by licensed nursing staff."]
 },
 sources:{abuse:["njDDD","njFAQ","njAPS","njAPSline","njKids"],incidents:["njIR","njIRpage"],medication:["njMeds","njTube"]}
});

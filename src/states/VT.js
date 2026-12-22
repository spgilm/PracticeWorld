/** Vermont: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"VT",name:"Vermont",checked:"2026-12-22",
 refs:{
  vtLaw:["33 V.S.A. § 6903 · Reporting suspected abuse of vulnerable adults","https://legislature.vermont.gov/statutes/section/33/069/06903"],
  vtCourts:["Vermont Judiciary · Abuse, neglect or exploitation of a vulnerable adult","https://www.vtcourts.gov/family/relief-abuse-neglect-or-exploitation-vulnerable-adult"],
  vtGuide:["Vermont DAIL · Adult Protective Services Guidebook (PDF)","https://dlp.vermont.gov/sites/dlp/files/documents/Vermont-APS-Guidebook_v5.pdf"],
  vtDCF:["Vermont DCF · Family Services contacts (report child abuse)","https://dcf.vermont.gov/fsd/contact"],
  vtMandated:["33 V.S.A. § 4913 · Reporting child abuse and neglect","https://legislature.vermont.gov/statutes/section/33/049/04913"],
  vtCIR:["Vermont DAIL · Critical Incident Reporting Guidelines (PDF)","https://asd.vermont.gov/sites/asd/files/documents/DAIL_CIR_Guidelines_6_2022.pdf"],
  vtNurse:["26 V.S.A. § 1572 · Nursing definitions, including delegation","https://legislature.vermont.gov/statutes/section/26/028/01572"]
 },
 rules:{
  abuse:[
   "Mandatory reporters include people who give caregiving or social services to adults. Report suspected abuse, neglect or exploitation of a vulnerable adult as soon as you can. The law’s outer limit is two business days (33 V.S.A. § 6903).",
   "Call Adult Protective Services at 1-800-564-1612, or use the APS online report form.",
   "Children under 18: mandated reporters call the DCF Child Protection Line at 1-800-649-5285, 24 hours a day, within 24 hours of first learning about the concern.",
   "In an emergency, call 911 first."],
  incidents:[
   "Developmental services agencies follow the DAIL Critical Incident Reporting Guidelines. The agency phones the state about the most serious incidents, and sends a written report within two business days.",
   "An incident report never replaces an abuse report."],
  medication:[
   "We could not confirm a single statewide medication certificate for developmental services staff in Vermont. Follow your agency’s policy and its nurse’s instructions.",
   "A registered nurse may delegate giving medication to trained staff. Give medication only if your agency has trained and authorized you."]
 },
 sources:{abuse:["vtLaw","vtCourts","vtGuide","vtDCF","vtMandated"],incidents:["vtCIR"],medication:["vtNurse"]}
});

/** Connecticut: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"CT",name:"Connecticut",checked:"2026-12-20",
 refs:{
  ctProtocol:["CT DDS · Regional abuse and neglect reporting protocol","https://portal.ct.gov/dds/home/regional-abuse-and-neglect-reporting-protocol"],
  ctFacts:["CT DDS · Abuse and neglect fact sheet (PDF)","https://portal.ct.gov/dds/-/media/dds/factsheets/ifs_abuneg_ind.pdf"],
  ctArchive:["CT DDS · Reporting protocol (Disability Rights CT note)","https://portal.ct.gov/dds/searchable-archive/investigations/investigations/regional-abuse-and-neglect-reporting-protocol"],
  ctMeds:["CT DDS · Medication Administration Certification Program","https://portal.ct.gov/dds/searchable-archive/educationalsupport/medication-administration/about-medication-administration-and-training-services"]
 },
 rules:{
  abuse:[
   "Every DDS and qualified provider employee or volunteer must report suspected abuse or neglect of a person with an intellectual disability (Conn. Gen. Stat. § 46a-11b).",
   "If you believe abuse or neglect happened, first act to stop it and protect the person, then report right away.",
   "Report abuse or neglect of a person with an intellectual disability to the DDS Abuse Investigation Division (AID), 1-844-878-8923. Speak to a person: a voicemail does not count as a report.",
   "Children 17 and under: also call the DCF Careline, 1-800-842-2288. Adults 60 and over: also call DSS Protective Services for the Elderly, 1-888-385-4225.",
   "Follow every verbal report with a written report. DDS and provider staff use Form 255.",
   "In an emergency, call 911 first."],
  incidents:[
   "A report to Disability Rights Connecticut does not meet the mandated reporting law. Report to AID or another authorized agency.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Non-licensed staff of DDS or its providers must complete the DDS Medication Administration Certification Program before giving medication, and recertify every two years.",
   "A registered nurse delegates medication administration to certified non-licensed staff."]
 },
 sources:{"abuse":["ctProtocol","ctFacts"],"incidents":["ctProtocol","ctArchive"],"medication":["ctMeds"]}
});

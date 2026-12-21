/** Alaska: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"AK",name:"Alaska",checked:"2026-12-21",
 refs:{
  akAPS:["Alaska DOH · Adult Protective Services, report of harm","https://health.alaska.gov/en/senior-and-disabilities-services/adult-protective-services-aps/"],
  akKids:["Alaska OCS · Report child abuse","https://dfcs.alaska.gov/office-of-childrens-services/"],
  akIncident:["7 AAC 130.224 · Critical incident reporting","https://www.law.cornell.edu/regulations/alaska/7-AAC-130.224"],
  akMeds:["7 AAC 130.227 · Giving medication and helping with it","https://www.law.cornell.edu/regulations/alaska/7-AAC-130.227"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: contact Adult Protective Services at 907-269-3666, or send a report of harm online.",
   "Children: call the child abuse hotline at 1-800-478-4444.",
   "In an emergency, call 911 first."],
  incidents:[
   "Waiver providers report a critical incident to the state within 1 business day of seeing it or learning about it (7 AAC 130.224).",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Helping a person take their own medication, and giving it to them, are different tasks with different training. Your agency keeps written proof of yours (7 AAC 130.227).",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["akAPS","akKids"],incidents:["akIncident"],medication:["akMeds"]}
});

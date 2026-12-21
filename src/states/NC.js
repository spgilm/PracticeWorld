/** North Carolina: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NC",name:"North Carolina",checked:"2026-12-21",
 refs:{
  ncAPS:["UNC School of Government · Adult protective services statutes (PDF)","https://www.sog.unc.edu/sites/default/files/APS.statutes.regs%20v3.pdf"],
  ncHCPR:["NC DHHS · Health Care Personnel Registry reports","https://info.ncdhhs.gov/DHSR/hcpr/flohcinv.html"],
  ncIncidents:["10A NCAC 27G .0604 · Incident reporting","https://regulations.justia.com/states/north-carolina/title-10a/chapter-27/subchapter-g/section-0600/section-27g-0604"],
  ncIRIS:["NC DHHS · Incident reporting manual (PDF)","https://www.ncdhhs.gov/media/192/open"],
  ncMeds:["10A NCAC 27G .0209 · Medication requirements","https://regulations.justia.com/states/north-carolina/title-10a/chapter-27/subchapter-g/section-0200/section-27g-0209"]
 },
 rules:{
  abuse:[
   "Anyone who has reason to believe that an adult with a disability needs protection must report it to the county department of social services (G.S. 108A-102).",
   "We could not confirm one phone number for the whole state. Keep your county’s number, including the one for nights and weekends, where every shift can find it.",
   "Children: the county department of social services takes these reports too.",
   "Agencies report allegations against health care workers to the Health Care Personnel Registry within 24 hours.",
   "In an emergency, call 911 first."],
  incidents:[
   "Level II and Level III incidents go into the state’s IRIS system within 72 hours of learning about them (10A NCAC 27G .0604).",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license may give medication only after training by a registered nurse, a pharmacist or another legally qualified person (10A NCAC 27G .0209).",
   "The agency must also check that you can do it safely and approve you for the task."]
 },
 sources:{abuse:["ncAPS","ncHCPR"],incidents:["ncIncidents","ncIRIS"],medication:["ncMeds"]}
});

/**
 * benefits.js — Work and benefits basics, in plain words, with sources. Benefits rules change every
 * year, so every fact has an official source and the date it was checked (CI fails after 12 months).
 * This is general information, not advice: talk to a free benefits counselor before you change anything.
 */
const benefitsInfo = (() => {
  const checked = "2026-12-21";
  const sources = Object.freeze({
    redbookNew: ["SSA Red Book: What's New in 2026", "https://www.ssa.gov/redbook/newfor2026.htm"],
    redbookSSI: ["SSA Red Book: SSI work incentives", "https://www.ssa.gov/redbook/eng/ssi-only-employment-supports.htm"],
    redbookTWP: ["SSA Red Book: Trial Work Period", "https://www.ssa.gov/redbook/eng/twp.htm"],
    redbookSSDI: ["SSA Red Book: SSDI employment supports", "https://www.ssa.gov/redbook/eng/ssdi-only-employment-supports.htm"],
    sga: ["SSA: Substantial Gainful Activity", "https://www.ssa.gov/OACT/COLA/sga.html"],
    wipa: ["Ticket to Work: find free benefits counseling (WIPA)", "https://choosework.ssa.gov/findhelp"],
    fica: ["IRS Topic 751: Social Security and Medicare withholding rates", "https://www.irs.gov/taxtopics/tc751"]
  });
  const f = (text, source) => Object.freeze({ text, source, checked });
  const explainers = Object.freeze(
    [
      {
        id: "paycheck",
        title: "How a paycheck works",
        facts: [
          f("Gross pay is what you earn before anything is taken out. Net pay is what you take home.", "fica"),
          f("Most paychecks have Social Security tax (6.2%) and Medicare tax (1.45%) taken out. Your pay stub lists them.", "fica")
        ]
      },
      {
        id: "ssi",
        title: "SSI and working",
        facts: [
          f(
            "For SSI, Social Security does not count the first $65 you earn in a month, plus half of the rest. So SSI goes down about $1 for every $2 you earn over $65.",
            "redbookSSI"
          ),
          f("In 2026, the most SSI pays one person is $994 a month (the federal benefit rate). Some states add more.", "redbookNew"),
          f("Students under 22 on SSI can earn up to $2,410 a month, up to $9,730 in 2026, without it counting.", "redbookNew")
        ]
      },
      {
        id: "ssdi",
        title: "SSDI and working",
        facts: [
          f("SSDI has a Trial Work Period: 9 months to test working while you keep your full SSDI check.", "redbookTWP"),
          f("In 2026, a month counts toward the Trial Work Period if you earn more than $1,210.", "redbookTWP"),
          f(
            "Social Security has an earnings level called Substantial Gainful Activity (SGA). In 2026 it is $1,690 a month, or $2,830 for people who are blind.",
            "sga"
          ),
          f("Most people who work after the Trial Work Period keep Medicare for at least 93 months.", "redbookSSDI")
        ]
      },
      {
        id: "report",
        title: "Reporting your work",
        facts: [
          f("If you get SSI or SSDI and start working, report your work and pay to Social Security. Keep your pay stubs.", "redbookSSI")
        ]
      }
    ].map(e => Object.freeze({ ...e, facts: Object.freeze(e.facts) }))
  );
  const counselor = Object.freeze({
    title: "Talk to a free benefits counselor before you change anything",
    text: "Work Incentives Planning and Assistance (WIPA) counselors are free. They help you see how a job would change your benefits.",
    source: "wipa"
  });
  return { checked, sources, explainers, counselor };
})();
if (typeof module === "object" && module.exports) module.exports = benefitsInfo;
else globalThis.benefitsInfo = benefitsInfo;

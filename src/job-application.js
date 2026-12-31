/** job-application.js — A pretend online job application. Checks explain instead of block, and
 * "Fill from my resume" copies only the pieces the applicant picks. Nothing is sent anywhere. */
const jobApplication = (() => {
  const days = Object.freeze(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  const parts = Object.freeze(["Morning", "Afternoon", "Evening"]);
  const fields = Object.freeze([
    { id: "name", label: "Full name", tip: "Write your first and last name." },
    {
      id: "phone",
      label: "Phone number",
      tip: "A number where you can answer or get messages. It's okay to use a support person's number if you agree on it."
    },
    { id: "email", label: "Email (optional)", tip: "If you don't have email, leave it blank. You can ask for help making one." },
    { id: "history", label: "Work history", tip: "Jobs, volunteering or school programs. Short is fine." },
    {
      id: "references",
      label: "References",
      tip: "People who know your work, like a job coach, teacher or volunteer leader. Ask them first."
    }
  ]);
  /** Friendly notes. Missing things are tips, never errors that stop you. */
  function check(form) {
    const notes = [];
    if (!String(form.name || "").trim()) notes.push("Add your name so they know who you are.");
    if (!/\d{3}.*\d{3}.*\d{4}/.test(String(form.phone || ""))) notes.push("Check your phone number: it usually has 10 digits.");
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email))
      notes.push("Your email looks unfinished. It needs an @ and a dot, like name@example.com.");
    if (!Object.values(form.availability || {}).some(v => v && v.length)) notes.push("Pick at least one time you can work.");
    return { ready: notes.length === 0, notes };
  }
  /** Try the form without making a resume or using anyone's real details. */
  const sample = {
    name: "Avery Park",
    contact: "avery@example.com",
    experience: [{ role: "Library helper", place: "Town Library", when: "Last summer" }],
    references: ["Rosa, library lead", "Sam, job coach"]
  };
  /** Available pieces for each form. A reference has its own switch, even when two names are alike. */
  function pieces(raw, online) {
    const r = resumeKit.clean(raw),
      { name, history } = fromResume(r);
    return [
      ["name", "Name", name],
      ...(online ? [["contact", "Phone or email", r.contact]] : []),
      ["history", "Work history", history],
      ...r.references.map((v, i) => ["ref" + i, "Reference " + (i + 1), v])
    ].filter(([, , v]) => v);
  }
  /** Copy only selected pieces into matching boxes. Unselected boxes keep their old answers. */
  function picked(rows, ids) {
    const out = {};
    // Build the reference field only from checked names, in resume order.
    for (const [id, , v] of rows)
      if (ids.includes(id)) {
        if (/^ref[0-2]$/.test(id)) out.references = out.references ? out.references + "\n" + v : v;
        else if (["name", "contact", "history"].includes(id)) out[id] = v;
      }
    return out;
  }
  /** Format name, history and references for a preview. */
  function fromResume(resume) {
    const r = globalThis.resumeKit ? resumeKit.clean(resume) : resume;
    return {
      name: r.name || "",
      history: r.experience.map(e => [e.role, e.place, e.when].filter(Boolean).join(", ")).join("\n"),
      references: r.references.join("\n")
    };
  }
  return { days, parts, fields, check, fromResume, sample, pieces, picked };
})();
if (typeof module === "object" && module.exports) {
  globalThis.resumeKit ||= require("./resume.js");
  module.exports = jobApplication;
} else globalThis.jobApplication = jobApplication;

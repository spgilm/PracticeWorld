/** resume.js — A simple picture resume. Nothing is required. toPrintable() builds one page and
 * trims long text so it fits. Saved only in this browser. */
const resumeKit = (() => {
  const KEY = "practiceworld.resume.v1";
  const skillChips = Object.freeze([
    "On time",
    "Friendly",
    "Careful",
    "Hard-working",
    "Follows directions",
    "Good with customers",
    "Good with animals",
    "Good with my hands",
    "Organized",
    "Team player",
    "Patient",
    "Learns quickly",
    "Counting money",
    "Cleaning",
    "Cooking",
    "Computer basics",
    "Lifting safely",
    "Good memory"
  ]);
  const kinds = Object.freeze([
    ["job", "Job"],
    ["volunteer", "Volunteering"],
    ["school", "School or program"]
  ]);
  const LIMITS = { name: 40, place: 40, role: 40, when: 30, what: 120, ref: 60, experience: 5, references: 3, skills: 10 };
  const text = (v, n) => (typeof v === "string" ? v.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n) : "");
  /** A saved resume made safe: text cut to size and lists of known length. */
  function clean(raw) {
    const r = raw && typeof raw === "object" ? raw : {};
    return {
      name: text(r.name, LIMITS.name),
      contact: text(r.contact, LIMITS.ref),
      skills: (Array.isArray(r.skills) ? skillChips.filter(s => r.skills.includes(s)) : []).slice(0, LIMITS.skills),
      experience: (Array.isArray(r.experience) ? r.experience : [])
        .map(e => ({
          kind: kinds.some(k => k[0] === e?.kind) ? e.kind : "job",
          place: text(e?.place, LIMITS.place),
          role: text(e?.role, LIMITS.role),
          when: text(e?.when, LIMITS.when),
          what: text(e?.what, LIMITS.what)
        }))
        .filter(e => e.place || e.role)
        .slice(0, LIMITS.experience),
      references: (Array.isArray(r.references) ? r.references : [])
        .map(x => text(x, LIMITS.ref))
        .filter(Boolean)
        .slice(0, LIMITS.references)
    };
  }
  /** One printable page: sections only when they have something in them. */
  function toPrintable(raw) {
    const r = clean(raw),
      sections = [];
    sections.push({ heading: r.name || "My resume", lines: r.contact ? [r.contact] : [] });
    if (r.skills.length) sections.push({ heading: "Skills", lines: [r.skills.join(" · ")] });
    // A section for each kind of experience there is, such as work or volunteering.
    for (const [kind, label] of kinds) {
      const items = r.experience.filter(e => e.kind === kind);
      if (items.length)
        sections.push({
          heading: label === "Job" ? "Work experience" : label,
          lines: items.map(e => [e.role, e.place, e.when].filter(Boolean).join(", ") + (e.what ? ": " + e.what : ""))
        });
    }
    sections.push({ heading: "References", lines: r.references.length ? r.references : ["Available on request"] });
    return sections;
  }
  /** Volunteer roles from the Volunteering stories. */
  const volunteerRoles = Object.freeze({
    "skill-vol-pantry": ["Town food pantry", "Volunteer", "Sorted donated food and checked dates"],
    "skill-vol-shelter": ["Animal shelter", "Volunteer dog walker", "Walked dogs and followed safety rules"],
    "skill-vol-park": ["Park cleanup", "Volunteer", "Picked up litter safely with a team"]
  });
  /** Adds a volunteer role (from the Volunteering stories). */
  const addVolunteer = (raw, place, role, what) => {
    const r = clean(raw);
    if (!r.experience.some(e => e.place === place && e.role === role))
      r.experience.push({ kind: "volunteer", place, role, when: "", what });
    return clean(r);
  };
  /** My resume from this device, cleaned, or an empty one. */
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return clean(null);
    }
  };
  /** Saves my resume after cleaning it. Returns false when the browser won't store it. */
  const save = r => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(r)));
    } catch {}
  };
  return { KEY, skillChips, kinds, LIMITS, clean, toPrintable, volunteerRoles, addVolunteer, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = resumeKit;
else globalThis.resumeKit = resumeKit;

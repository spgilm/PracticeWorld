# Privacy, accessibility and safety boundaries

[Live application](https://practiceworld.onrender.com/) · [Project overview](../README.md)

## Data handling

PracticeWorld does not require accounts, external AI models, analytics or a database. It is not designed to collect participant records. Never enter real names, health information, school records, employee information or other sensitive content.

| Data | Lifecycle |
| --- | --- |
| Typed draft / AAC composition | Browser memory only; cleared by explicit submission, closing or session changes as applicable. |
| Custom words | Temporary in-memory vocabulary; not included in workplace save data. |
| Character memory | Bounded authored event IDs, counts, poses and communication metadata; no raw message transcript. |
| Daily and room progress | In-memory fictional state; pauses and town return preserve applicable state. |
| Explicit workplace save | Versioned allowlisted fictional task IDs in localStorage; no messages. Not encrypted. |
| Voice output | Browser speech APIs; local English voices by default. No recording or speech transcript storage. |
| Authored system speech | Explicit opt-in only; platform may use online speech. Never use for arbitrary participant drafts or screen reading. |

The website hosting provider and browser may process ordinary connection metadata as part of delivering a website. No claim is made about the provider's independent data practices.

## Access features

Native buttons, keyboard navigation, visible focus, responsive layouts, larger text, picture view, optional local narration, explicit choice previews, manual board scanning, manual spoken-control scanning, symbolic AAC, typed messages, reduced-motion support and optional local synthesized sound are included. Picture view reduces visual instruction clutter but keeps guidance in the DOM. Decorative original SVG and CSS art is hidden from assistive technologies when a native control already supplies the accessible name.

Accessibility regressions use browser automation, responsive viewport tests and axe checks. These are not a WCAG conformance claim, formal switch-device certification, real-device validation or proof that a person can use the interface independently. Test with actual assistive technologies and intended users before institutional adoption.

## Autonomy and safety

All practice is voluntary and ungraded. Refusal, withdrawal, breaks and communication repair are normal choices. No automated inference of disability, emotion or capability is performed. Simulated character replies are authored and bounded. No task controls real equipment, medicine, food preparation, vehicles, money or people. The prototype is not a replacement for a clinical AAC system, person-centered support plan, qualified educator, employment assessment or emergency support.

The recorded voice diagnostic plays only a fixed embedded authored sample; it never consumes participant text and does not contact a media service. The system-default retry applies only to authored speech after opt-in, including when an enumerated local voice fails. It must not be used for private drafts.

The bundled character bank contains 154 pre-generated original authored lines. Selection requires an exact authored character and text key. Participant typed/AAC input is never used to generate or select a recording through the private speech path. No participant recording, third-party TTS request or user data is sent by the bank.

The bank expansion to 197 lines uses fictional domain transitions only. No participant drafts or stored messages are used to generate clips. The research Flite build is excluded from the deployed site; the prototype worker accepts bounded fictional English test text and can be terminated on cancellation.

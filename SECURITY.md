# Security

PracticeWorld is a portfolio project. It has no paid service, no ads and no trackers. Everything a person makes stays in their own browser unless they turn on the optional account.

## Report a problem

Open an [issue](https://github.com/spgilm/PracticeWorld/issues) that says you found a security problem. Leave out the details and ask for a private way to send them. You don't need an account in the app.

## What protects people

- **No names needed.** The app works without an account. Counts of which features get opened hold no personal data.
- **A content security policy** on every page lists the only places the app may talk to: this site, the jsDelivr file server, the project's own database, and the model download for the optional practice partner. Pages have no inline scripts.
- **Nothing from outside is trusted.** Links, backups, team files and shared stories or comics are read into new, checked objects. Unknown fields are dropped, text is shown as text, and sizes are limited. `tests/hostile-input.test.js` tries to break this.
- **Database rules.** Each person can read, change and delete only their own rows. Row level security is on for every table.
- **Exact versions.** Workflow actions are pinned to a commit. The account library is loaded with an integrity check.
- **No secrets in the code.** The database key in the code is the public one that is meant for browsers. The rules above are what guard the data.

## What it doesn't do

- The site is static, so a few protections that need server headers, such as blocking other sites from framing it, are not set.
- Anyone who can use the device can see what is saved in its browser. Play preferences has a setup lock, but it is there to prevent accidents. It is not a password.

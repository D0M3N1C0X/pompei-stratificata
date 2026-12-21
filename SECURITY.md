# Security

**After AD 79** is a static site and an installable web app. It has no server, no accounts and collects no data
(see the [privacy notice](privacy.html), in Italian).

## Reporting a problem

Please do not describe it in a public issue. Use **Report a vulnerability** in the
[Security tab](https://github.com/D0M3N1C0X/pompei-stratificata/security); if the button is not there, open an issue that says only
that you found a security problem, and you will get a private channel. Say what you did and what happened. It is
maintained by one person: expect an answer within a week. Only the published version is supported.

## What it is built to withstand

- **Everything is served from the same site.** Models, textures and texts are part of the build.
- **The build is reproducible in CI**: dependencies are locked, and the published site is built and checked by the
  workflow, never uploaded by hand. CodeQL scans the code and the workflows; Dependabot keeps the actions current.

# Security policy

This repository is the source of [vecvel.com](https://vecvel.com). Only the version deployed from `main` is supported.

## Reporting a vulnerability

Please don't open a public issue. Report it privately instead:

- through GitHub: **Security** tab, then **Report a vulnerability**, or
- by email to support@vecvel.com with "Security" in the subject.

Include the page or endpoint, steps to reproduce and what an attacker could do. We'll reply within a few days and let you know when it's fixed.

Areas we care most about: the admin panel under `/protected_vecvel/admin`, its API routes under `/api/admin`, the contact and support forms, and anything that could expose data from the database.

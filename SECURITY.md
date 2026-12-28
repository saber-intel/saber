# Security Policy

## Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's
[private vulnerability reporting](https://github.com/saber-intel/saber/security/advisories/new)
for this repository, and include steps to reproduce and the affected area.

Never include real credentials or personal data in a report.

## Secrets

Real values belong only in local `.env` files (git-ignored) and in the
hosting provider's environment settings. `.env.example` files contain
placeholders only.

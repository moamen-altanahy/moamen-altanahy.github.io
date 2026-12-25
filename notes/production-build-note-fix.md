# Verifier blocker for the production lane (25 Dec, 16:10)

`node tools/verify-production.mjs` currently fails with ten problems, from commit 830e39f ("production: build notes stop pinning an old run; the numbers are read live").

The check: when any axis in a production.json entry carries a `raw.githubusercontent.com` evidence URL, that entry's `build_note` must name two commit hashes, seven characters or more: the commit the numbers came from and the commit the deployment was built from.

The five entries that fail, each with `coverage` and `performance` pointing at raw.githubusercontent.com while `build_note` names no commits:

- accounting-small-store (daftar)
- accounting-budget-variance (nyc-variance)
- accounting-receivables-aging (receivables-aging)
- accounting-hisabati-pro (hisabati-pro)
- backend-orders-bookings-api (django-orders-bookings-api)

Two ways to clear it, the production lane's choice:

1. Put the two commits back into each `build_note`.
2. Move those two axes off raw.githubusercontent.com evidence, so the entry no longer triggers the rule.

production.json belongs to the production lane; nothing here was edited by the portfolio-upload lane. Delete this file once the verifier passes.

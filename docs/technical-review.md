# Cliq final technical review

Reviewed on 3 December 2026. Original main baseline was `4417c2f`. The independently reviewed remediation was `4c48c0d` on `fix/storetasker-readiness`.

**Storetasker portfolio — READY WITH DOCUMENTED LIMITATIONS.** Cliq demonstrates a commercially used headless Shopify architecture, with a reproducible local build and automated coverage of the main security and checkout boundaries. Primedep is offline, so this is a repository case study. It cannot demonstrate a currently live storefront or an externally verified test checkout.

**Production deployment — NOT READY.** Stripe, Shopify, MongoDB and inventory behaviour have not been exercised together in a sandbox. The dependency audit still reports eight high-severity findings in the production dependency tree. Production also needs checkout abuse controls and operational monitoring of unresolved payments.

## Independent findings

| Severity | Evidence and disposition |
| --- | --- |
| Critical | Four production-tree audit findings in `cross-spawn`, `decompress`, `form-data` and `tar` were traced to specific dependencies. Patched the process launcher and multipart library, and removed an unused CMS dependency tree. The final audits report zero critical findings. [Dependency assessment](dependency-audit.md) |
| High | The description editor and its exported server-side write could run without authorisation. The page and actual MongoDB write now check the authenticated administrator, and the write rejects malformed IDs and oversized descriptions. [Editor](../app/admin/edit-product-descriptions/page.tsx) · [Write](../actions/getAllProducts.ts) |
| High | Verified paid sessions with missing or mismatched order records were visible only through webhook errors. The handler now persists those cases in `checkoutreviews` before acknowledging them. A failed database write returns a retryable error. [Webhook](../app/api/webhooks/stripe/route.ts) · [Review model](../models/CheckoutReview.ts) |
| High | A Shopify checkout sync claim did prevent ordinary duplicate writes, but confirmed rejection and uncertain outcomes had no different persisted states. The claim now records `processing`, followed by `synced`, `rejected` or `uncertain`. A worker crash leaves a searchable stale claim. A signed failed-payment event can update only its matching pending session. [Webhook](../app/api/webhooks/stripe/route.ts) · [Shopify client](../lib/utils/shopify-order.ts) |
| Medium | OAuth callback validation used a string prefix. It now checks the parsed destination origin, and administrator sign-in requires the Google profile to attest to a verified email. [Auth](../lib/auth/config.ts) |
| Medium | Shopify stock can change after the Storefront quote. Order creation asks Shopify to claim stock under its configured policy, which is conditional. Test-stock movement and concurrent purchases still need sandbox verification. [Quote](../lib/utils/checkout.ts) · [Shopify inventory policy](https://shopify.dev/docs/api/admin-graphql/2026-10/enums/OrderCreateInputsInventoryBehavior) |
| Medium | The guest confirmation uses the Stripe session ID as an access token and returns the customer's email once Stripe verifies payment. It avoids returning shipping details and uses private, no-store responses. Treat the URL as sensitive and review access logging and request throttling before rollout. [Guest order summary](../app/api/orders/details/route.ts) |
| Medium | Public checkout can consume Stripe, Shopify and MongoDB resources. Cart constraints cap variants and per-variant quantities, but infrastructure-level request-size and abuse limits have not been validated. [Checkout](../app/api/checkout/route.ts) |
| Low | The Stripe cancel URL pointed to an absent cart page. It now targets the existing checkout cancel page. [Checkout](../app/api/checkout/route.ts) |

Review also confirmed fail-closed Stripe signature verification over the raw request body, a fresh GBP catalogue quote, server-side total matching and atomic single-claim behaviour. The former stock, fulfilment, email and webhook diagnostic routes are absent from the production build. Current checkout and Stripe paths avoid logging raw headers, credentials, payment payloads and shipping data. Shopify documents the order mutation, offline access token and inventory-policy input used by the code. [Stripe webhook documentation](https://docs.stripe.com/webhooks) · [Shopify order mutation](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/orderCreate)

## Verification

- 32 tests across four suites, including signed and invalid webhook delivery, duplicate and concurrent calls, catalogue price overrides, stock rejection, Shopify transport timeouts, explicit rejection, failed payment, durable review failures, and admin write authorisation. The test suite uses mocks for external services and a real Stripe SDK signature check against local fixtures.
- Type checking, configured lint and production build passed. The build emitted a Sentry/OpenTelemetry dynamic dependency warning. Lint reports the upstream deprecation of `next lint`.
- Pattern scan of tracked files and Git history covered private keys, common Stripe, Shopify, GitHub, AWS and Google credential patterns and MongoDB URLs with embedded credentials. It found no matches. It does not cover every provider-specific format or previously deleted unreachable history.
- npm audit moved from 112 to 59 findings across the full tree and from 105 to 46 in the production tree. Critical findings fell from four to zero in both. [Package-by-package evidence](dependency-audit.md)
- Live integration verification awaits dedicated Stripe test credentials, a Shopify development store and isolated MongoDB. The [README](../README.md) contains the operator procedure to resolve ambiguous writes, confirmed rejections and legacy paid sessions.

## Changes

Authentication and product writes are in `lib/auth/config.ts`, `actions/getAllProducts.ts` and the description editor page. Payment changes are in the checkout and Stripe routes, Shopify client and the order/review models. The lockfile, manifest, portfolio README, review documents and four test files hold the remaining changes. All changes are on the local review branch.

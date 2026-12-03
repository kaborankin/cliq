# Cliq | Headless Shopify storefront

Cliq is the codebase for Primedep, a commercial storefront that previously operated online. Primedep has since been taken offline. The repository is maintained as an engineering case study of connecting Shopify's catalogue and order management to a custom storefront and Stripe Checkout.

## Engineering contribution

I built the Next.js storefront and cart, integrated the Shopify Storefront GraphQL catalogue and variant data, and connected Stripe Checkout to the local order record and Shopify Admin GraphQL. The final review hardened server-side pricing, signature verification, duplicate delivery handling, and administrative access.

## Architecture

- **Storefront:** Next.js App Router, React, TypeScript and Tailwind CSS. Shopify Storefront GraphQL provides catalogue, variant and availability data.
- **Checkout:** The cart submits variant IDs and quantities. The server quotes current GBP prices from Shopify, creates a pending order with Mongoose and MongoDB, and links it to a Stripe Checkout session.
- **Payment and order sync:** The webhook verifies Stripe's raw-body signature and matches a paid session to the saved order, amount and currency. An atomic MongoDB claim allows one delivery to call Shopify Admin GraphQL. Shopify creates the paid order and attempts to claim stock under its inventory policy.
- **Administration:** Manual stock and fulfilment work happens in Shopify Admin. The storefront's description editor checks the configured administrator at page load and at the database write.

## Local development

Use Node.js 22 or newer and npm. Copy these placeholders into an ignored `.env.local` and supply test-only values where needed.

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=your-dev-store.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=
SHOPIFY_ADMIN_API_TOKEN=
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
MONGODB_URI=mongodb://127.0.0.1:27017/cliq-test
DATABASE_URL=mongodb://127.0.0.1:27017/cliq-test
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=
GOOGLE_ID=
GOOGLE_SECRET=
ADMIN_EMAIL=
```

Use an offline Shopify Admin token with `write_orders` and access to the required customer data. The Storefront token needs product listing and inventory reads. The default Shopify API version is `2026-10`. For email tests, set the `EMAIL_SERVER_*` settings and `EMAIL_FROM` to a local mail catcher.

```sh
npm ci
npm test
npm run typecheck
npm run lint
npm run build
npm run dev
```

For a future end-to-end check, use a Stripe test account, a Shopify development store and isolated MongoDB. Forward Stripe CLI test events with `stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed --forward-to localhost:3000/api/webhooks/stripe`. Check paid order creation and inventory, abandoned checkout, failed payment, duplicate delivery and the customer order summary.

## Reconciling payments

1. Find unresolved records in MongoDB's `checkoutreviews` collection with `{ resolvedAt: null }`. These identify paid sessions with missing or mismatched orders, legacy quotes, or missing shipping details. Their `_id` is the Stripe session ID. Also review paid records in `orders` without a Shopify order ID. These include `rejected`, `uncertain`, stale `processing` and older records with a claim but no state.
2. Verify the Stripe payment, refund status, currency, total, shipping and variant quantities. Search Shopify for the exact `cliq-<orderId>` tag. For older orders, also check Shopify's notes and Stripe history because that tag may be absent. An empty search alone does not prove that a timed-out request failed.
3. If exactly one matching Shopify order exists, record its ID and number on the verified MongoDB order and set `shopifySyncState` to `synced`. If Shopify explicitly rejected the order, investigate the cause and decide whether to create it manually in Shopify or refund through Stripe. For an uncertain or stale claim, establish the outcome first and never clear the claim just to replay a webhook. Confirm the resolution before setting `resolvedAt` on a review record. Review and fulfilment access belongs to authorised operators in the respective services.

## Verification and limitations

The regression suite uses local Stripe signatures and mocks Stripe retrieval, Shopify, MongoDB and email. It covers verified payment, server-side pricing, insufficient stock at quote time, unauthorised edits, concurrent webhook delivery, and reconciliation after Shopify failures. See the [final technical review](docs/technical-review.md) for the recorded test, build and dependency audit results.

A catalogue quote does not reserve inventory during Stripe Checkout. Stock can change before Shopify creates the paid order. Sandbox credentials were unavailable for live integration verification, and automated refund handling, reconciliation alerts and production load testing are outside this case study.

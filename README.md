# Cliq

Cliq is a headless Shopify storefront built with Next.js, React and TypeScript. Shopify supplies the product catalogue and variants, Stripe hosts checkout, and MongoDB tracks each order through payment and Shopify order creation.

## How checkout works

1. The cart submits variant IDs and quantities. The server checks availability and calculates GBP prices from Shopify Storefront GraphQL using a fresh request.
2. Stripe Checkout collects payment, contact and shipping details. The pending MongoDB order stores the quoted total and is linked to its Stripe session before the checkout URL is returned.
3. The webhook verifies the Stripe signature and matches the paid session, currency and amount to the stored order. A conditional MongoDB update claims the Shopify sync once.
4. Shopify Admin GraphQL creates the paid order and claims inventory according to Shopify's inventory policy. Inventory is never changed when a shopper opens Stripe Checkout. The storefront uses Shopify Admin for manual fulfilment and stock adjustments.

## Run locally

Use Node.js 22 or newer and npm. Put local settings in `.env.local`.

| Setting | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Storefront origin, for example `http://localhost:3000` |
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` | Development store hostname, without a scheme |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Public Storefront token with product listing and inventory read access |
| `SHOPIFY_ADMIN_API_TOKEN` | Offline Admin API token with `write_orders` and access to the required customer data |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe test keys |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for the local Stripe CLI listener or test webhook destination |
| `MONGODB_URI`, `DATABASE_URL` | Local or dedicated test MongoDB connections used by checkout and existing storefront data routes |
| `EMAIL_SERVER_HOST`, `EMAIL_SERVER_PORT`, `EMAIL_SERVER_SECURE`, `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD`, `EMAIL_FROM` | Optional SMTP settings. Use a mail catcher when testing confirmation email |

The default Shopify Admin and Storefront API version is `2026-10`. An existing `SHOPIFY_ADMIN_API_VERSION` override should point to a supported version that provides the documented `orderCreate` schema.

```sh
npm ci
npm test
npm run typecheck
npm run build
npm run dev
```

Run the Stripe CLI in test mode with `stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded --forward-to localhost:3000/api/webhooks/stripe`. Use its signing secret for the local app. For end-to-end verification, use a GBP development-store variant, test Stripe payment and an isolated database. Confirm that opening or abandoning checkout leaves inventory unchanged, a paid checkout produces one local and one Shopify order, retrying the Stripe event preserves the Shopify order and stock, and the customer summary shows the verified payment.

## Order reconciliation

Inventory can change between the catalog check and payment. If Shopify fails to confirm creation, the order remains paid locally and the webhook returns an error for visibility. A persisted claim prevents an uncertain write from being sent again automatically. Use the order ID from server logs to search Shopify for the `cliq-<orderId>` tag. If an order exists, reconcile its Shopify ID and number with the local order. If the result is still uncertain, investigate before reissuing the order or deciding on a refund.

Open Stripe sessions created before this change lack a trusted server quote. Reconcile those payments against Stripe and Shopify manually before treating them as fulfilled. Previously synced orders with a matching Stripe session can still acknowledge duplicate webhook deliveries.

## Verification scope

The test suite runs without external credentials. It uses local Stripe signature generation and mocks Shopify, the database and email. End-to-end coverage requires Stripe test credentials, a Shopify development store with Admin and Storefront tokens, and test MongoDB. Validate Shopify stock handling, order creation and webhook delivery in that environment before rollout.

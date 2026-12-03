import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import { stripe } from "@/lib/stripe";

jest.doMock("@/lib/dbConnect", () => ({ __esModule: true, default: jest.fn() }));
jest.doMock("@/models/Order", () => ({
  __esModule: true,
  default: { create: jest.fn(), updateOne: jest.fn() },
}));
const { POST } = require("@/app/api/checkout/route") as typeof import("@/app/api/checkout/route");
const { default: dbConnect } = jest.requireMock<{ default: jest.Mock }>("@/lib/dbConnect");
const { default: Order } = jest.requireMock<{ default: Record<string, jest.Mock<() => Promise<unknown>>> }>("@/models/Order");

const variantId = "gid://shopify/ProductVariant/123";

function checkout(quantity: number) {
  return new Request("http://localhost/api/checkout", {
    method: "POST",
    headers: { origin: "https://untrusted.example" },
    body: JSON.stringify({ items: [{ external_variant_id: variantId, price: "0.01", quantity }] }),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.replaceProperty(process, "env", {
    ...process.env,
    NEXT_PUBLIC_APP_URL: "https://store.example",
    STRIPE_SECRET_KEY: "sk_test_fixture",
    NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: "sandbox.myshopify.com",
    NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN: "fixture",
  });
});

afterEach(() => { jest.restoreAllMocks(); });

test("charges the Shopify quote and links the Stripe session before returning checkout", async () => {
  const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ data: { nodes: [{
    id: variantId, title: "Default Title", availableForSale: true, quantityAvailable: 5,
    currentlyNotInStock: false, price: { amount: "12.34", currencyCode: "GBP" },
    product: { id: "gid://shopify/Product/1", title: "Catalog product" },
  }] } }));
  Order.create.mockResolvedValue({ orderId: "order-fixture", id: "db-fixture" });
  const createSession = jest.spyOn(stripe.checkout.sessions, "create").mockResolvedValue({
    id: "cs_test_fixture", url: "https://checkout.stripe.com/fixture",
  } as Awaited<ReturnType<typeof stripe.checkout.sessions.create>>);

  const response = await POST(checkout(2));

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ url: "https://checkout.stripe.com/fixture" });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(Order.create).toHaveBeenCalledWith(expect.objectContaining({ checkoutAmount: 2468 }));
  expect(createSession).toHaveBeenCalledWith(expect.objectContaining({
    line_items: [{ quantity: 2, price_data: {
      unit_amount: 1234, currency: "gbp", product_data: { name: "Catalog product" },
    } }],
    cancel_url: "https://store.example/checkout/cancel",
    success_url: "https://store.example/checkout/success?session_id={CHECKOUT_SESSION_ID}",
  }), { idempotencyKey: "order-fixture" });
  expect(Order.updateOne).toHaveBeenCalledWith({ _id: "db-fixture" }, { stripeSessionId: "cs_test_fixture" });
});

test("rejects invalid quantity before accessing Stripe or MongoDB", async () => {
  const createSession = jest.spyOn(stripe.checkout.sessions, "create");
  expect((await POST(checkout(0))).status).toBe(400);
  expect(dbConnect).not.toHaveBeenCalled();
  expect(createSession).not.toHaveBeenCalled();
});

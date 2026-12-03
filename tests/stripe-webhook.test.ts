import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import { stripe } from "@/lib/stripe";

jest.doMock("@/lib/dbConnect", () => ({ __esModule: true, default: jest.fn() }));
jest.doMock("@/models/CheckoutReview", () => ({ __esModule: true, default: { updateOne: jest.fn() } }));
jest.doMock("@/models/Order", () => ({
  __esModule: true,
  default: { findOne: jest.fn(), updateOne: jest.fn(), exists: jest.fn() },
}));
jest.doMock("@/lib/utils/email", () => ({ sendOrderConfirmationEmail: jest.fn() }));
jest.doMock("@/lib/utils/shopify-order", () => ({
  ...jest.requireActual<typeof import("@/lib/utils/shopify-order")>("@/lib/utils/shopify-order"),
  createShopifyOrder: jest.fn(),
}));
const { POST } = require("@/app/api/webhooks/stripe/route") as typeof import("@/app/api/webhooks/stripe/route");
const { default: dbConnect } = jest.requireMock<{ default: jest.Mock }>("@/lib/dbConnect");
const { default: Order } = jest.requireMock<{ default: Record<string, jest.Mock<() => Promise<unknown>>> }>("@/models/Order");
const { createShopifyOrder } = jest.requireMock<{ createShopifyOrder: jest.Mock<() => Promise<unknown>> }>("@/lib/utils/shopify-order");
const { default: Review } = jest.requireMock<{ default: { updateOne: jest.Mock } }>("@/models/CheckoutReview");
const { ShopifyOrderRejected } = jest.requireActual<typeof import("@/lib/utils/shopify-order")>("@/lib/utils/shopify-order");
const { sendOrderConfirmationEmail } = jest.requireMock<{ sendOrderConfirmationEmail: jest.Mock<() => Promise<boolean>> }>("@/lib/utils/email");

const secret = "whsec_fixture";
const order = {
  id: "local-id", checkoutAmount: 1234, stripeSessionId: "cs_test_fixture",
  items: [{ external_variant_id: "gid://shopify/ProductVariant/123", quantity: 1, price: "12.34" }],
};
const session = {
  id: order.stripeSessionId,
  mode: "payment",
  payment_status: "paid",
  metadata: { orderId: "fixture", orderDbId: order.id },
  currency: "gbp",
  amount_total: order.checkoutAmount,
  customer_details: { email: "test@example.com" },
  shipping_details: {
    name: "Test Buyer",
    address: { line1: "Example Road", city: "London", country: "GB", postal_code: "SW1A 1AA" },
  },
};

function webhook(body = session, signed = true, type = "checkout.session.completed") {
  const payload = JSON.stringify({ type, data: { object: body } });
  return new Request("http://localhost/api/webhooks/stripe", {
    method: "POST",
    headers: signed ? {
      "stripe-signature": stripe.webhooks.generateTestHeaderString({ payload, secret }),
    } : {},
    body: payload,
  });
}

beforeEach(() => {
  jest.resetAllMocks();
  jest.replaceProperty(process, "env", { ...process.env, STRIPE_WEBHOOK_SECRET: secret });
  Order.findOne.mockResolvedValue(order);
  Order.updateOne.mockResolvedValue({ modifiedCount: 1 });
  jest.mocked(createShopifyOrder).mockResolvedValue({ id: "gid://shopify/Order/1", name: "#1001" });
  jest.mocked(sendOrderConfirmationEmail).mockResolvedValue(true);
  jest.spyOn(stripe.checkout.sessions, "retrieve")
    .mockResolvedValue(session as unknown as Awaited<ReturnType<typeof stripe.checkout.sessions.retrieve>>);
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => { jest.restoreAllMocks(); });

test("rejects unsigned and invalidly signed deliveries before database access", async () => {
  expect((await POST(webhook(session, false))).status).toBe(400);
  const request = webhook();
  request.headers.set("stripe-signature", "invalid");
  expect((await POST(request)).status).toBe(400);
  expect(dbConnect).not.toHaveBeenCalled();
});

test("fails closed when the signing secret is missing", async () => {
  delete process.env.STRIPE_WEBHOOK_SECRET;
  expect((await POST(webhook())).status).toBe(503);
  expect(dbConnect).not.toHaveBeenCalled();
});

test("ignores an unpaid signed checkout session", async () => {
  expect((await POST(webhook({ ...session, payment_status: "unpaid" }))).status).toBe(200);
  expect(dbConnect).not.toHaveBeenCalled();
});

test.each([{ checkoutAmount: 999 }, { stripeSessionId: "cs_test_other" }, { checkoutAmount: undefined }])(
  "does not sync an unverified order", async mismatch => {
    Order.findOne.mockResolvedValue({ ...order, ...mismatch });
    expect((await POST(webhook())).status).toBe(200);
    expect(Review.updateOne).toHaveBeenCalledWith(
      { _id: session.id }, expect.objectContaining({ $setOnInsert: expect.objectContaining({ amount: 1234 }) }),
      { upsert: true, runValidators: true },
    );
    expect(Order.updateOne).not.toHaveBeenCalled();
    expect(createShopifyOrder).not.toHaveBeenCalled();
  },
);

test("claims once, saves the Shopify order, and acknowledges replay", async () => {
  expect((await POST(webhook())).status).toBe(200);
  expect(Order.updateOne).toHaveBeenNthCalledWith(1,
    expect.objectContaining({ status: "pending", shopifySyncStartedAt: null }),
    expect.objectContaining({ paymentStatus: "paid" }),
  );
  expect(Order.updateOne).toHaveBeenNthCalledWith(2,
    { _id: order.id, shopifyOrderId: null }, expect.objectContaining({ shopifyOrderId: "gid://shopify/Order/1" }),
  );
  Order.findOne.mockResolvedValue({ ...order, shopifyOrderId: "gid://shopify/Order/1" });
  expect((await POST(webhook())).status).toBe(200);
  expect(createShopifyOrder).toHaveBeenCalledTimes(1);
  expect(sendOrderConfirmationEmail).toHaveBeenCalledTimes(1);
});

test("keeps an uncertain Shopify outcome for reconciliation instead of retrying the write", async () => {
  jest.mocked(createShopifyOrder).mockRejectedValueOnce(new Error("Timed out"));
  expect((await POST(webhook())).status).toBe(200);
  expect(Order.updateOne).toHaveBeenLastCalledWith(
    { _id: order.id, shopifyOrderId: null }, expect.objectContaining({ shopifySyncState: "uncertain" }),
  );
  Order.findOne.mockResolvedValue({ ...order, shopifySyncState: "uncertain" });
  Order.updateOne.mockResolvedValue({ modifiedCount: 0 });
  Order.exists.mockResolvedValue(null);
  expect((await POST(webhook())).status).toBe(200);
  expect(createShopifyOrder).toHaveBeenCalledTimes(1);
  expect(sendOrderConfirmationEmail).not.toHaveBeenCalled();
});

test("only the winning conditional update creates a Shopify order during concurrent delivery", async () => {
  Order.updateOne.mockResolvedValueOnce({ modifiedCount: 1 }).mockResolvedValueOnce({ modifiedCount: 0 });
  Order.exists.mockResolvedValue(null);
  const responses = await Promise.all([POST(webhook()), POST(webhook())]);
  expect(responses.map(response => response.status).sort()).toEqual([200, 503]);
  expect(createShopifyOrder).toHaveBeenCalledTimes(1);
});

test("persists explicit Shopify rejection separately from an uncertain write", async () => {
  createShopifyOrder.mockRejectedValueOnce(new ShopifyOrderRejected("Insufficient inventory"));
  expect((await POST(webhook())).status).toBe(200);
  expect(Order.updateOne).toHaveBeenLastCalledWith(
    { _id: order.id, shopifyOrderId: null }, expect.objectContaining({ shopifySyncState: "rejected" }),
  );
  expect(sendOrderConfirmationEmail).not.toHaveBeenCalled();
});

test("records a signed failed payment only against the matching pending session", async () => {
  const request = webhook({ ...session, payment_status: "unpaid" }, true, "checkout.session.async_payment_failed");
  expect((await POST(request)).status).toBe(200);
  expect(Order.updateOne).toHaveBeenCalledWith(
    { orderId: "fixture", stripeSessionId: session.id, status: "pending", paymentStatus: "pending" },
    expect.objectContaining({ paymentStatus: "failed" }),
  );
  expect(createShopifyOrder).not.toHaveBeenCalled();
});

test("returns a retryable error when the paid review record cannot be saved", async () => {
  Order.findOne.mockResolvedValue(null);
  Review.updateOne.mockImplementationOnce(() => { throw new Error("Database unavailable"); });
  expect((await POST(webhook())).status).toBe(500);
  expect(createShopifyOrder).not.toHaveBeenCalled();
});

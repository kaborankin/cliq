import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { parseCheckoutCart, quoteCheckout } from "@/lib/utils/checkout";
import { createShopifyOrder, ShopifyOrderRejected } from "@/lib/utils/shopify-order";

const variantId = "gid://shopify/ProductVariant/123";
const variant = {
  id: variantId,
  title: "Default Title",
  availableForSale: true,
  quantityAvailable: 5,
  currentlyNotInStock: false,
  price: { amount: "12.34", currencyCode: "GBP" },
  product: { id: "gid://shopify/Product/1", title: "Catalog product" },
};

let fetchMock: jest.SpiedFunction<typeof fetch>;

beforeEach(() => {
  fetchMock = jest.spyOn(globalThis, "fetch");
  jest.replaceProperty(process, "env", {
    ...process.env,
    NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: "sandbox.myshopify.com",
    NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN: "fixture",
    SHOPIFY_ADMIN_API_TOKEN: "fixture",
  });
});

afterEach(() => { jest.restoreAllMocks(); });

describe("Checkout catalog quote", () => {
  test("normalizes saved variant IDs and combines quantities", () => {
    expect(parseCheckoutCart({ items: [
      { external_variant_id: "", variant_id: 123, quantity: 2 },
      { external_variant_id: variantId, quantity: 3 },
    ] })).toEqual(new Map([[variantId, 5]]));
  });

  test.each([0, -1, 1.5, "2", 100])("rejects invalid quantity %p", quantity => {
    expect(parseCheckoutCart({ items: [{ variant_id: 123, quantity }] })).toBeNull();
  });

  test("rejects unrelated Shopify IDs and excessive combined quantities", () => {
    expect(parseCheckoutCart({ items: [{ variant_id: "gid://shopify/Product/123", quantity: 1 }] })).toBeNull();
    expect(parseCheckoutCart({ items: [{ variant_id: 123, quantity: 50 }, { variant_id: 123, quantity: 50 }] })).toBeNull();
  });

  test("takes the name and amount from Shopify", async () => {
    fetchMock.mockResolvedValue(Response.json({ data: { nodes: [variant] } }));
    const cart = parseCheckoutCart({ items: [{ variant_id: 123, quantity: 2, price: "0.01", name: "Stale cart name" }] });
    expect(cart).not.toBeNull();
    await expect(quoteCheckout(cart!)).resolves.toEqual([
      { id: variantId, productId: variant.product.id, quantity: 2, unitAmount: 1234, name: variant.product.title },
    ]);
    expect(fetchMock.mock.calls[0][1]?.cache).toBe("no-store");
  });

  test.each([null, { ...variant, availableForSale: false }, { ...variant, quantityAvailable: 1 },
    { ...variant, price: { ...variant.price, currencyCode: "USD" } }])("rejects unavailable or non-GBP variants", async node => {
    fetchMock.mockResolvedValue(Response.json({ data: { nodes: [node] } }));
    await expect(quoteCheckout(new Map([[variantId, 2]]))).resolves.toBeNull();
  });
});

test("creates a paid Shopify order using the variant GID and Shopify inventory policy", async () => {
  const order = { id: "gid://shopify/Order/1", name: "#1001" };
  fetchMock.mockResolvedValue(Response.json({ data: { orderCreate: { order, userErrors: [] } } }));
  await expect(createShopifyOrder({
    orderId: "fixture-order",
    email: "test@example.com",
    items: [{ variantId, quantity: 2, price: "12.34" }],
    shippingAddress: { firstName: "Test", lastName: "Buyer", address1: "Example Road", city: "London", countryCode: "GB", zip: "SW1A 1AA" },
  })).resolves.toEqual(order);

  const [url, request] = fetchMock.mock.calls[0];
  expect(url).toBe("https://sandbox.myshopify.com/admin/api/2026-10/graphql.json");
  expect(JSON.parse(String(request?.body)).variables).toMatchObject({
    order: {
      currency: "GBP",
      financialStatus: "PAID",
      tags: ["stripe", "cliq-fixture-order"],
      lineItems: [{ variantId, quantity: 2, priceSet: { shopMoney: { amount: "12.34", currencyCode: "GBP" } } }],
    },
    options: { inventoryBehaviour: "DECREMENT_OBEYING_POLICY" },
  });
});

test("classifies Shopify user errors as rejection and transport errors as uncertain", async () => {
  const input = {
    orderId: "fixture-order",
    email: "test@example.com",
    items: [{ variantId, quantity: 2, price: "12.34" }],
    shippingAddress: {
      firstName: "Test", lastName: "Buyer", address1: "Example Road",
      city: "London", countryCode: "GB", zip: "SW1A 1AA",
    },
  };
  fetchMock.mockResolvedValueOnce(Response.json({
    data: { orderCreate: { order: null, userErrors: [{ message: "Insufficient inventory" }] } },
  }));
  await expect(createShopifyOrder(input)).rejects.toThrow(ShopifyOrderRejected);

  const timeout = new DOMException("Timed out", "TimeoutError");
  fetchMock.mockRejectedValueOnce(timeout);
  await expect(createShopifyOrder(input)).rejects.toBe(timeout);
});

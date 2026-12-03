import { validateShopifyAdminConfig } from "./shopify";

interface PaidOrder {
  orderId: string;
  email: string;
  items: { variantId: string; quantity: number; price: string }[];
  shippingAddress: {
    firstName: string;
    lastName: string;
    address1: string;
    address2?: string;
    city: string;
    provinceCode?: string;
    countryCode: string;
    zip: string;
  };
}

export class ShopifyOrderRejected extends Error {}

export async function createShopifyOrder(order: PaidOrder) {
  let config;
  try {
    config = validateShopifyAdminConfig();
  } catch {
    throw new ShopifyOrderRejected("Shopify Admin configuration is missing");
  }
  const { adminToken, domain, apiVersion } = config;
  const response = await fetch("https://" + domain + "/admin/api/" + apiVersion + "/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": adminToken },
    body: JSON.stringify({
      query: `mutation CreatePaidOrder($order: OrderCreateOrderInput!, $options: OrderCreateOptionsInput!) {
        orderCreate(order: $order, options: $options) {
          order { id name }
          userErrors { field message }
        }
      }`,
      variables: {
        order: {
          email: order.email,
          currency: "GBP",
          financialStatus: "PAID",
          shippingAddress: order.shippingAddress,
          tags: ["stripe", "cliq-" + order.orderId],
          lineItems: order.items.map(item => ({
            variantId: item.variantId,
            quantity: item.quantity,
            priceSet: { shopMoney: { amount: item.price, currencyCode: "GBP" } },
          })),
        },
        options: {
          inventoryBehaviour: "DECREMENT_OBEYING_POLICY",
          sendReceipt: false,
          sendFulfillmentReceipt: false,
        },
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) throw new Error("Shopify order request failed");
  const payload = await response.json();
  const result = payload.data?.orderCreate;
  if (result?.order === null && Array.isArray(result.userErrors) &&
      result.userErrors.length > 0 && !payload.errors?.length) {
    throw new ShopifyOrderRejected("Shopify rejected the order");
  }
  const created = result?.order;
  if (typeof created?.id !== "string" || typeof created.name !== "string") {
    throw new Error("Shopify did not confirm order creation");
  }
  return { id: created.id as string, name: created.name as string };
}

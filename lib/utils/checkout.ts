import { z } from "zod";
import { SHOPIFY_API_VERSION, validateShopifyStorefrontConfig } from "./shopify";

const variantId = z.union([
  z.string().regex(/^(?:gid:\/\/shopify\/ProductVariant\/)?[1-9]\d*$/),
  z.number().int().positive().safe(),
]).transform(id => String(id).startsWith("gid:") ? String(id) : "gid://shopify/ProductVariant/" + id);

const cart = z.object({
  items: z.array(z.object({
    external_variant_id: z.string().optional(),
    variant_id: z.union([z.string(), z.number()]).optional(),
    quantity: z.number().int().min(1).max(99),
  })).min(1).max(100),
});

export function parseCheckoutCart(body: unknown) {
  const items = (body as { items?: unknown } | null)?.items;
  if (!Array.isArray(items) || items.length > 100) return null;

  const result = cart.safeParse(body);
  if (!result.success) return null;

  const quantities = new Map<string, number>();
  for (const item of result.data.items) {
    const id = variantId.safeParse(item.external_variant_id || item.variant_id);
    if (!id.success) return null;

    const quantity = (quantities.get(id.data) ?? 0) + item.quantity;
    if (quantity > 99) return null;
    quantities.set(id.data, quantity);
  }
  return quantities;
}

const catalog = z.object({
  data: z.object({
    nodes: z.array(z.object({
      id: z.string(),
      availableForSale: z.boolean(),
      quantityAvailable: z.number().nullable(),
      currentlyNotInStock: z.boolean(),
      price: z.object({ amount: z.string(), currencyCode: z.string() }),
      product: z.object({ id: z.string(), title: z.string() }),
      title: z.string(),
    }).nullable()),
  }),
});

export async function quoteCheckout(quantities: Map<string, number>) {
  const { domain, token } = validateShopifyStorefrontConfig();
  const response = await fetch("https://" + domain + "/api/" + SHOPIFY_API_VERSION + "/graphql.json", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({
      query: `query CheckoutVariants($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on ProductVariant {
            id title availableForSale quantityAvailable currentlyNotInStock
            price { amount currencyCode }
            product { id title }
          }
        }
      }`,
      variables: { ids: [...quantities.keys()] },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Shopify catalog request failed");
  const payload = await response.json();
  if (payload.errors?.length) throw new Error("Shopify catalog query failed");
  const variants = catalog.parse(payload).data.nodes;
  const items = [];
  for (const [id, quantity] of quantities) {
    const variant = variants.find(node => node?.id === id);
    if (!variant?.availableForSale || variant.price.currencyCode !== "GBP") return null;
    if (variant.quantityAvailable !== null && quantity > variant.quantityAvailable &&
        !variant.currentlyNotInStock) return null;

    const amount = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(variant.price.amount);
    if (!amount) return null;
    const unitAmount = Number(amount[1]) * 100 + Number((amount[2] ?? "").padEnd(2, "0"));
    if (unitAmount < 1) return null;

    const name = variant.title === "Default Title" ? variant.product.title :
      variant.product.title + " - " + variant.title;
    items.push({ id, productId: variant.product.id, quantity, unitAmount, name });
  }
  return items;
}

/**
 * Utility for fetching and using content from pages like FAQ, Returns Policy, and About Us
 */

// Define the content we want to extract
interface StoreContent {
  faq: string;
  returns: string;
  aboutUs: string;
}

// Cache the content
let storeContentCache: StoreContent | null = null;
let lastCacheTime = 0;
const CACHE_TTL = 3600000; // 1 hour in milliseconds

/**
 * Returns, FAQ, and About Us information for the chat assistant
 */
export const getStoreContent = async (): Promise<StoreContent> => {
  // Return cached content if available and fresh
  const now = Date.now();
  if (storeContentCache && now - lastCacheTime < CACHE_TTL) {
    return storeContentCache;
  }
  
  // This would normally fetch content from your pages dynamically
  // For now, we'll use hardcoded content as a demonstration
  const content: StoreContent = {
    faq: `
Frequently Asked Questions:

Q: How long does shipping take?
A: Domestic orders typically arrive in 3-5 business days. International orders may take 7-14 business days.

Q: Do you offer international shipping?
A: Yes, we ship to most countries worldwide. Shipping costs vary based on location.

Q: What payment methods do you accept?
A: We accept all major credit cards, PayPal, Apple Pay, and Google Pay.

Q: How can I track my order?
A: You'll receive a shipping confirmation email with tracking information once your order ships.

Q: Are the retro games authentic?
A: Yes, all our products are authentic retro games, not reproductions or fakes.
`,

    returns: `
Returns Policy:

- We accept returns within 30 days of purchase
- Items must be returned with original packaging
- Return shipping costs are the responsibility of the customer for non-defective items
- Defective items can be returned for free replacement or refund
- Refunds are processed within 5-7 business days after we receive the returned item
- For sanitary reasons, opened games cannot be returned unless defective
- To initiate a return, please email support@primedep.com with your order number
`,

    aboutUs: `
About PrimeDep:

PrimeDep is a specialized online retailer focused on authentic retro gaming cartridges and nostalgic tech gear. Founded in 2022 by passionate gamers, we're dedicated to preserving gaming history through meticulous sourcing and verification of classic games.

Our mission is to help both collectors and casual players experience the magic of classic gaming with confidence in the authenticity and quality of every purchase. Each product is carefully inspected and tested before shipping.

We believe that classic games deserve to be played and cherished for generations to come. That's why we focus exclusively on authentic original products rather than reproductions.

Based in the UK, we ship worldwide to bring retro gaming joy to customers everywhere.
`
  };
  
  // Cache the content
  storeContentCache = content;
  lastCacheTime = now;
  
  return content;
};

type Product = {
  id: string | number;
  name: string;
  price?: string | number;
  quantity?: number;
  variant?: string;
  category?: string;
  position?: number;
};

// Define proper types for dataLayer items
interface DataLayerItem {
  event: string;
  ecommerce?: {
    currencyCode?: string;
    add?: {
      products: Array<{
        id: string | number;
        name: string;
        price?: string | number;
        quantity: number;
        variant?: string;
        category?: string;
        [key: string]: unknown;
      }>;
    };
    detail?: {
      products: Array<{
        id: string | number;
        name: string;
        price?: string | number;
        variant?: string;
        category?: string;
        [key: string]: unknown;
      }>;
    };
    checkout?: {
      actionField: {
        step: number;
        [key: string]: unknown;
      };
      products: Array<{
        id: string | number;
        name: string;
        price?: string | number;
        quantity: number;
        variant?: string;
        [key: string]: unknown;
      }>;
    };
    purchase?: {
      actionField: {
        id: string;
        revenue: number;
        tax: number;
        shipping: number;
        [key: string]: unknown;
      };
      products: Array<{
        id: string | number;
        name: string;
        price?: string | number;
        quantity: number;
        variant?: string;
        [key: string]: unknown;
      }>;
    };
    // Add other ecommerce actions as needed
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

// Define window with dataLayer type
interface WindowWithDataLayer {
  dataLayer?: DataLayerItem[];
}

// Checks if dataLayer exists
const hasDataLayer = () => {
  return typeof window !== 'undefined' && window.dataLayer !== undefined;
};

// Initialize the dataLayer if it doesn't exist
export const initDataLayer = () => {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
  }
};

// Track page view
export const trackPageView = (url: string) => {
  if (!hasDataLayer()) return;
  
  window.dataLayer.push({
    event: 'pageview',
    page: url
  });
};

// Safely track product view
export function trackProductView(product: {
  id: string | number;
  name: string;
  price?: string | number;
  variant?: string;
  category?: string;
}) {
  if (typeof window === 'undefined') return;

  // Use type assertion to access dataLayer on window
  const dataLayerWindow = window as unknown as WindowWithDataLayer;
  
  // Initialize dataLayer if it doesn't exist
  if (!dataLayerWindow.dataLayer) {
    dataLayerWindow.dataLayer = [];
  }
  
  dataLayerWindow.dataLayer.push({
    event: 'productView',
    ecommerce: {
      detail: {
        products: [{
          id: product.id,
          name: product.name,
          price: product.price,
          variant: product.variant,
          category: product.category,
        }]
      }
    }
  });
}

// Fix the addToCart tracking function
export function trackAddToCart(product: {
  id: string | number;
  name: string;
  price?: string | number;
  quantity: number;
  variant?: string;
  category?: string;
}) {
  if (typeof window === 'undefined') return;
  
  // Use safe type assertion for window
  const dataLayerWindow = window as unknown as WindowWithDataLayer;
  
  // Initialize dataLayer if it doesn't exist
  if (!dataLayerWindow.dataLayer) {
    dataLayerWindow.dataLayer = [];
  }
  
  // Now push with proper typing
  dataLayerWindow.dataLayer.push({
    event: 'addToCart',
    ecommerce: {
      currencyCode: 'GBP',
      add: {
        products: [{
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: product.quantity,
          variant: product.variant,
          category: product.category
        }]
      }
    }
  });
}

// Track checkout steps with better error handling
export const trackCheckoutStep = (step: number, products: Product[]) => {
  if (typeof window === 'undefined') return;
  
  try {
    // Use safe type assertion for window
    const dataLayerWindow = window as unknown as WindowWithDataLayer;
    
    // Initialize dataLayer if it doesn't exist
    if (!dataLayerWindow.dataLayer) {
      dataLayerWindow.dataLayer = [];
    }
    
    dataLayerWindow.dataLayer.push({
      event: 'checkout',
      ecommerce: {
        checkout: {
          actionField: { step },
          products: products.map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            quantity: p.quantity || 1,
            variant: p.variant
          }))
        }
      }
    });
    
    console.log(`Tracked checkout step ${step} with ${products.length} products`);
  } catch (error) {
    console.error("Error tracking checkout step:", error);
  }
};

// Function to track checkout steps
export function trackCheckout(
  step: number,
  products: Array<{
    id: string | number;
    name: string;
    price?: string | number;
    quantity: number;
    variant?: string;
  }>
) {
  if (typeof window === 'undefined') return;
  
  // Use safe type assertion for window
  const dataLayerWindow = window as unknown as WindowWithDataLayer;
  
  // Initialize dataLayer if it doesn't exist
  if (!dataLayerWindow.dataLayer) {
    dataLayerWindow.dataLayer = [];
  }
  
  // Push checkout event with proper typing
  dataLayerWindow.dataLayer.push({
    event: 'checkout',
    ecommerce: {
      checkout: {
        actionField: { step },
        products: products.map(p => ({
          id: p.id,
          name: p.name,
          price: p.price,
          quantity: p.quantity,
          variant: p.variant
        }))
      }
    }
  });
}

// Track purchase
export const trackPurchase = (transactionId: string, revenue: number, tax: number, shipping: number, products: Product[]) => {
  if (typeof window === 'undefined') return;
  
  // Use safe type assertion for window
  const dataLayerWindow = window as unknown as WindowWithDataLayer;
  
  // Initialize dataLayer if it doesn't exist
  if (!dataLayerWindow.dataLayer) {
    dataLayerWindow.dataLayer = [];
  }
  
  dataLayerWindow.dataLayer.push({
    event: 'purchase',
    ecommerce: {
      purchase: {
        actionField: {
          id: transactionId,
          revenue: revenue,
          tax: tax,
          shipping: shipping
        },
        products: products.map(p => ({
          id: p.id,
          name: p.name,
          price: p.price,
          quantity: p.quantity || 1,
          variant: p.variant
        }))
      }
    }
  });
};

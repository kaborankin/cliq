export const SHOPIFY_API_VERSION = '2026-10';

/**
 * Utility functions for Shopify integration
 */

/**
 * Validates Shopify Storefront API configuration
 * @returns Object containing the Shopify token and domain
 * @throws Error if configuration is missing or invalid
 */
export function validateShopifyStorefrontConfig() {
  const token = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  
  if (!token || token.trim() === '') {
    throw new Error('Shopify Storefront access token is not configured. Please check your environment variables.');
  }
  
  if (!domain || domain.trim() === '') {
    throw new Error('Shopify domain is not configured. Please check your environment variables.');
  }
  
  return { token, domain };
}

/**
 * Validates Shopify Admin API configuration
 * @returns Object containing the Shopify admin token and domain
 * @throws Error if configuration is missing or invalid
 */
export function validateShopifyAdminConfig() {
  const adminToken = process.env.SHOPIFY_ADMIN_API_TOKEN;
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const apiVersion = process.env.SHOPIFY_ADMIN_API_VERSION || SHOPIFY_API_VERSION;
  
  if (!adminToken || adminToken.trim() === '') {
    throw new Error('Shopify Admin API token is not configured. Please check your environment variables.');
  }
  
  if (!domain || domain.trim() === '') {
    throw new Error('Shopify domain is not configured. Please check your environment variables.');
  }
  
  return { adminToken, domain, apiVersion };
}

/**
 * Check if Shopify Storefront API is properly configured
 * @returns Boolean indicating whether Shopify is configured
 */
export function isShopifyConfigured(): boolean {
  try {
    validateShopifyStorefrontConfig();
    return true;
  } catch {
    // Error is intentionally ignored - we just want to know if config exists
    return false;
  }
}

/**
 * Check if Shopify Admin API is properly configured
 * @returns Boolean indicating whether Shopify Admin API is configured
 */
export function isShopifyAdminConfigured(): boolean {
  try {
    validateShopifyAdminConfig();
    return true;
  } catch {
    // Error is intentionally ignored - we just want to know if config exists
    return false;
  }
}

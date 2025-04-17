import { NextResponse, NextRequest } from "next/server";
import { validateShopifyAdminConfig } from "@/lib/utils/shopify";

// Define type interfaces to replace 'any'
interface InventoryItemUpdate {
  inventory_item_id?: string | number;
  inventoryItemId?: string | number;
  variantId?: string | number;
  variant_id?: string | number;
  location_id?: string;
  locationId?: string;
  available?: number;
  quantity?: number;
}

interface ShopifyInventoryUpdate {
  inventory_item_id: string | number;
  location_id: string;
  available: number;
}

interface UpdateError {
  update: InventoryItemUpdate;
  reason: string;
}

export async function POST(req: NextRequest) {
  try {
    // Parse request body
    const body = await req.json();
    console.log("Processing inventory update request:", JSON.stringify(body, null, 2));
    
    // Handle different possible formats of the request body
    const updates = processUpdateFormat(body);
    
    if (!updates || updates.length === 0) {
      return NextResponse.json({
        success: false,
        error: "No valid inventory updates found in request"
      }, { status: 400 });
    }

    // Validate updates before proceeding with Shopify API calls
    const invalidUpdates = validateUpdates(updates);
    if (invalidUpdates.length > 0) {
      console.log("Invalid inventory updates:", invalidUpdates);
      return NextResponse.json({
        success: false,
        error: "Invalid inventory updates",
        invalidUpdates
      }, { status: 400 });
    }

    // Only proceed with Shopify API if we have valid updates
    // Validate Shopify Admin API configuration before proceeding
    const { adminToken, domain, apiVersion } = validateShopifyAdminConfig();
    
    const results = [];
    const locationId = process.env.SHOPIFY_LOCATION_ID; // Make sure this is set in your environment variables

    // Return success response if location ID is missing instead of erroring out
    if (!locationId) {
      console.warn("Shopify location ID not configured. Skipping inventory updates.");
      return NextResponse.json({
        success: true,
        warning: "Shopify location ID is not configured. Inventory was not updated.",
        skippedUpdates: updates
      });
    }

    // Process each update operation
    for (const update of updates) {
      // Map client data format to Shopify format
      const shopifyUpdate = mapToShopifyFormat(update, locationId);
      
      // Skip updates with missing required fields
      if (!shopifyUpdate.inventory_item_id) {
        results.push({
          success: false,
          error: "Missing inventory_item_id",
          originalUpdate: update
        });
        continue;
      }
      
      // Construct the Shopify Admin API URL
      const url = `https://${domain}/admin/api/${apiVersion}/inventory_levels/set.json`;
      
      console.log(`Making request to Shopify API: ${url}`, JSON.stringify(shopifyUpdate, null, 2));
      
      try {
        // Make the API request to Shopify
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Access-Token': adminToken
          },
          body: JSON.stringify(shopifyUpdate)
        });
        
        // Process response
        if (!response.ok) {
          const errorText = await response.text();
          let errorData;
          try {
            errorData = JSON.parse(errorText);
          } catch {
            errorData = { message: errorText };
          }
          
          console.error(`Shopify API error (${response.status}):`, errorData);
          
          results.push({
            success: false,
            error: errorData.errors || `Request failed with status ${response.status}`,
            originalUpdate: update
          });
        } else {
          const data = await response.json();
          results.push({
            success: true,
            data,
            originalUpdate: update
          });
        }
      } catch (error) {
        results.push({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          originalUpdate: update
        });
      }
    }
    
    // Determine overall success
    const hasFailures = results.some(result => !result.success);
    
    return NextResponse.json({
      success: !hasFailures,
      results
    }, { status: hasFailures ? 207 : 200 }); // Use 207 Multi-Status for partial success
    
  } catch (error) {
    console.error('Shopify inventory update error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred during inventory update'
    }, { status: 500 });
  }
}

/**
 * Process different formats of inventory update requests
 */
function processUpdateFormat(body: unknown): InventoryItemUpdate[] {
  const typedBody = body as Record<string, unknown>;
  
  // If the body already has the expected format
  if (typedBody.updates && Array.isArray(typedBody.updates)) {
    return typedBody.updates as InventoryItemUpdate[];
  }
  
  // If body itself is an array of updates
  if (Array.isArray(typedBody)) {
    return typedBody as InventoryItemUpdate[];
  }
  
  // If body is a single update object
  if (typedBody.variantId !== undefined || typedBody.inventory_item_id !== undefined) {
    return [typedBody as InventoryItemUpdate];
  }
  
  // Return empty array if no valid format found
  return [];
}

/**
 * Validate that updates have valid values
 * @param updates Array of inventory updates
 * @returns Array of invalid updates with reasons
 */
function validateUpdates(updates: InventoryItemUpdate[]): UpdateError[] {
  const invalidUpdates: UpdateError[] = [];
  
  for (const update of updates) {
    const variantId = update.inventory_item_id || update.inventoryItemId || update.variantId || update.variant_id;
    
    // Check for invalid variant IDs
    if (!variantId || variantId === "0" || variantId === 0) {
      invalidUpdates.push({
        update,
        reason: "Invalid or missing variant ID"
      });
      continue;
    }
    
    // Check for invalid quantity
    const quantity = update.available || update.quantity;
    if (quantity === undefined || quantity === null) {
      invalidUpdates.push({
        update,
        reason: "Missing quantity value"
      });
    }
  }
  
  return invalidUpdates;
}

/**
 * Map client-side update format to Shopify's expected format
 */
function mapToShopifyFormat(update: InventoryItemUpdate, defaultLocationId: string): ShopifyInventoryUpdate {
  // Extract the ID with proper null handling
  const variantId = update.inventory_item_id || 
                    update.inventoryItemId || 
                    update.variantId || 
                    update.variant_id;
  
  // Map from our custom format to Shopify's expected format
  return {
    // Use a default string value if no valid ID is found
    inventory_item_id: variantId || '0',
                        
    // Use provided location_id or default
    location_id: update.location_id || 
                update.locationId || 
                defaultLocationId,
                
    // The available quantity - note that negative values adjust inventory down
    available: typeof update.available === 'number' ? 
              update.available : 
              (typeof update.quantity === 'number' ? 
                update.quantity : 
                0)
  };
}
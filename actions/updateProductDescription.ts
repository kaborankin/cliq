// actions/updateProductDescription.ts
"use server";

import { MongoClient, ServerApiVersion } from 'mongodb';
import { Product } from '@/types/Product';
const uri = process.env.MONGODB_URI || ''; //read from env vars


const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

export async function updateProductDescription(productId: string, description: string, provider: string, externalId:string): Promise<{ success: boolean; message: string, updatedProduct?: any }> {
    try {
        if (!uri) {
            throw new Error("MongoDB connection string is missing in the environment variables");
        }
      await client.connect();
        const database = client.db('cliqsaver');
        const products = database.collection('products');

        const updateResult = await products.updateOne(
            {  $or: [{id: productId}, {external_id: externalId}] }, //match by local id or external id.
            { $set: { description: description } }
        );

        if (updateResult.modifiedCount === 0) {
              console.log(`[updateProductDescription] No documents were modified for product ID: ${productId} and external id: ${externalId}`)
            return { success: false, message: 'Product not found or description was not modified' };
        }
         const productData = await products.findOne({$or: [{id: productId}, {external_id: externalId}] })
          if(!productData) {
             console.error(`[updateProductDescription] Could not find product with  ID ${productId} and external id: ${externalId}`);
             return { success: false, message: 'Product not found after update' }
         }
          console.log(`[updateProductDescription] Successfully updated product with ID ${productId} and external id: ${externalId} `, productData);

          return { success: true, message: 'Successfully updated description', updatedProduct: productData };
    } catch (error: any) {
         console.error(`[updateProductDescription] Failed to update product with ID ${productId} and external id: ${externalId}: ${error.message}`);
        return { success: false, message: error.message || 'Failed to update description' };
    }  finally {
        await client.close();
    }
}

export async function updateProductDescriptionAction(productId: string, description: string, provider: string, externalId: string): Promise<Product | null> {
        try {
            const response = await updateProductDescription(productId, description, provider, externalId);
             if (response.success && response.updatedProduct) {
                return response.updatedProduct;
             } else {
                  console.error(`[updateProductDescriptionAction] Could not update description ${response.message}`);
                 return null;
            }
        } catch (e: any) {
              console.error(`[updateProductDescriptionAction] Could not update description ${e.message}`);
            return null;
        }
    }
"use server"

import { handleApiError } from '@/lib/utils/apiUtils';
import { getPrintfulOrderStatus, createPrintfulOrder } from '@/actions/getOrders';
import { PrintfulOrder } from '@/types/OrderTypes';

interface ShippingAddress {
    line1: string | null | undefined;
    city: string | null | undefined;
    country: string | null | undefined;
    postal_code: string | null | undefined;
}


interface createOrderData {
    items: {
         quantity: number,
         variant_id: number,
         product_id: number
    }[],
     address_to: {
      first_name: string,
      last_name: string,
      email: string,
      country: string,
      address1: string,
      city: string,
       zip: string,
    },
    external_id: string,
    shipping?: {
        name: string | null | undefined,
         address: ShippingAddress | null | undefined
    },
}


export async function getOrderStatus(orderId: string, provider: 'printful' ): Promise<PrintfulOrder | undefined> {
    try {
        if (provider === 'printful') {
            return await getPrintfulOrderStatus(orderId) as PrintfulOrder
        }
        return undefined
    } catch (error) {
       handleApiError(error, `Error getting order status from ${provider}`)
       throw error
    }
}

export async function createOrder(orderData: createOrderData, provider: 'printful'): Promise<PrintfulOrder | undefined> {
    try {
        if (provider === 'printful') {
            return await createPrintfulOrder(orderData);
        }
    return undefined
    } catch (error) {
        handleApiError(error, `Error creating order from ${provider}`);
       throw error
    }
}
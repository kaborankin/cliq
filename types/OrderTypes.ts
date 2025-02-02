export interface PrintfulOrder {
    id: number;
    external_id: string;
     status: string,
    shipping?: any,
     items: {
      quantity: number,
      variant_id: number,
      product_id: number
    }[]
    created: string;
}
export interface PrintifyOrder {
    id: number,
    order_id: string,
    status: string,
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
    }
}
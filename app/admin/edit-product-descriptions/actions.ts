"use server";

import { updateCustomDescription } from "@/actions/products";

export async function updateDescriptionAction(formData: FormData) {
  const productId = formData.get("productId")?.toString();
  const description = formData.get("description")?.toString();
  if (!productId || !description) {
    throw new Error("Missing product id or description");
  }
  return await updateCustomDescription(productId, description);
}

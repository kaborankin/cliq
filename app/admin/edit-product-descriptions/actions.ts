// app/admin/edit-product-descriptions/actions.ts
"use server";

import { updateCustomDescription } from "@/actions/getAllProducts";
import { redirect } from "next/navigation";

export async function updateDescriptionAction(formData: FormData) {
  const productId = formData.get("productId") as string;
  const description = formData.get("description") as string;
    await updateCustomDescription(productId, description);
   redirect("/admin/edit-product-descriptions?updated=true");
}
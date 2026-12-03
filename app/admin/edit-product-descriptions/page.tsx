import React from "react";
import { redirect } from "next/navigation";
import { isAdminSession } from "@/lib/auth/config";
// Removed unused 'redirect' import
// import { redirect } from "next/navigation";
import { getAllProducts } from "@/actions/getAllProducts";
import ToastNotifierWrapper from "@/components/ToastNotifierWrapper";
import { updateDescriptionAction } from "@/app/admin/edit-product-descriptions/actions"; // import server action from the new file

export const dynamic = "force-dynamic";

export default async function EditProductDescriptionsPage() {
  if (!await isAdminSession()) redirect("/auth/signin");
  const products = await getAllProducts();
  return (
    <div className="container mx-auto p-8">
      {/* Replace dynamic import with client component wrapper */}
      <ToastNotifierWrapper />
      <h1 className="text-2xl font-bold mb-6">Edit Product Descriptions</h1>
      {products.map((product) => (
        <form
          key={product.id}
          action={updateDescriptionAction}
          // Remove method attribute as it will be provided automatically by React
          suppressHydrationWarning // added to ignore hydration mismatches
          className="mb-4 border p-4 rounded-md"
        >
          {/* ...existing code... */}
          <input type="hidden" name="productId" value={product.id} />
          <h2 className="text-xl font-semibold mb-2">{product.name}</h2>
          <textarea
            name="description"
            defaultValue={product.customDescription || product.description}
            className="w-full border p-2 mb-2"
            rows={3}
          />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">
            Update Description
          </button>
        </form>
      ))}
    </div>
  );
}

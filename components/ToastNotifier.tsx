"use client";
import { useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useSearchParams, useRouter } from "next/navigation";

export default function ToastNotifier() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams?.get("updated") === "true") {
      toast.success("Description updated successfully!");
      // Remove the query parameter after showing the toast
      router.replace("/admin/edit-product-descriptions");
    }
  }, [searchParams, router]);

  return <Toaster />;
}
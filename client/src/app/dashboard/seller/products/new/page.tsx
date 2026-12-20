import type { Metadata } from "next";
import { AddProductForm } from "@/components/dashboard/SellerPages";

export const metadata: Metadata = { title: "Add Product" };
export const instant = false;

export default function NewProductPage() {
  return <AddProductForm />;
}

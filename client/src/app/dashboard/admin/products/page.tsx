import type { Metadata } from "next";
import { AdminProducts } from "@/components/dashboard/AdminPages";

export const metadata: Metadata = { title: "Products" };
export const instant = false;

export default function AdminProductsPage() {
  return <AdminProducts />;
}

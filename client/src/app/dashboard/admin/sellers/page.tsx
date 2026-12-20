import type { Metadata } from "next";
import { AdminSellers } from "@/components/dashboard/AdminPages";

export const metadata: Metadata = { title: "Seller Requests" };
export const instant = false;

export default function AdminSellersPage() {
  return <AdminSellers />;
}

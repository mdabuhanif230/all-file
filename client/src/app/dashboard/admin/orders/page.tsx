import type { Metadata } from "next";
import { AdminOrders } from "@/components/dashboard/AdminPages";

export const metadata: Metadata = { title: "Orders" };
export const instant = false;

export default function AdminOrdersPage() {
  return <AdminOrders />;
}

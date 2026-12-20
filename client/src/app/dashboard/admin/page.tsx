import type { Metadata } from "next";
import { AdminOverview } from "@/components/dashboard/AdminPages";

export const metadata: Metadata = { title: "Admin Dashboard" };
export const instant = false;

export default function AdminDashboardPage() {
  return <AdminOverview />;
}

import type { Metadata } from "next";
import { AdminPayments } from "@/components/dashboard/AdminPages";

export const metadata: Metadata = { title: "Payments" };
export const instant = false;

export default function AdminPaymentsPage() {
  return <AdminPayments />;
}

import type { Metadata } from "next";
import { SellerOverview } from "@/components/dashboard/SellerPages";

export const metadata: Metadata = { title: "Seller Dashboard" };
export const instant = false;

export default function SellerDashboardPage() {
  return <SellerOverview />;
}

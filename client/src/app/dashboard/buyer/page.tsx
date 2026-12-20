import type { Metadata } from "next";
import { BuyerOverview } from "@/components/dashboard/BuyerPages";

export const metadata: Metadata = { title: "Buyer Dashboard" };
export const instant = false;

export default function BuyerDashboardPage() {
  return <BuyerOverview />;
}

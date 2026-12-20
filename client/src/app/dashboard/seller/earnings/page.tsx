import type { Metadata } from "next";
import { SellerEarnings } from "@/components/dashboard/SellerPages";

export const metadata: Metadata = { title: "Earnings" };
export const instant = false;

export default function EarningsPage() {
  return <SellerEarnings />;
}

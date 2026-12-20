import type { Metadata } from "next";
import { BuyerPurchases } from "@/components/dashboard/BuyerPages";

export const metadata: Metadata = { title: "My Purchases" };
export const instant = false;

export default function PurchasesPage() {
  return <BuyerPurchases />;
}

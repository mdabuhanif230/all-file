import type { Metadata } from "next";
import { SellerSales } from "@/components/dashboard/SellerPages";

export const metadata: Metadata = { title: "Sales" };
export const instant = false;

export default function SalesPage() {
  return <SellerSales />;
}

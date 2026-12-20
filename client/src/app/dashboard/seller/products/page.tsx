import type { Metadata } from "next";
import { MyProducts } from "@/components/dashboard/SellerPages";

export const metadata: Metadata = { title: "My Products" };
export const instant = false;

export default function MyProductsPage() {
  return <MyProducts />;
}

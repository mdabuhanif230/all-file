import type { Metadata } from "next";
import { BuyerReviews } from "@/components/dashboard/BuyerPages";

export const metadata: Metadata = { title: "My Reviews" };
export const instant = false;

export default function BuyerReviewsPage() {
  return <BuyerReviews />;
}

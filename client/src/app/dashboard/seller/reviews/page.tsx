import type { Metadata } from "next";
import { SellerReviews } from "@/components/dashboard/SellerPages";

export const metadata: Metadata = { title: "Reviews" };
export const instant = false;

export default function SellerReviewsPage() {
  return <SellerReviews />;
}

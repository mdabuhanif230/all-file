import type { Metadata } from "next";
import { AdminReviews } from "@/components/dashboard/AdminPages";

export const metadata: Metadata = { title: "Reviews" };
export const instant = false;

export default function AdminReviewsPage() {
  return <AdminReviews />;
}

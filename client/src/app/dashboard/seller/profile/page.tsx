import type { Metadata } from "next";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata: Metadata = { title: "Profile" };
export const instant = false;

export default function SellerProfilePage() {
  return <ProfileView role="seller" />;
}

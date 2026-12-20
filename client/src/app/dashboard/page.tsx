import { DashboardIndexRedirect } from "@/components/dashboard/DashboardIndexRedirect";

export const instant = false;

/** /dashboard → the signed-in user's role home (buyer/seller/admin). */
export default function DashboardIndexPage() {
  return <DashboardIndexRedirect />;
}

import type { ReactNode } from "react";
import DashboardLayoutClient from "@/components/dashboard/DashboardLayoutClient";

export const instant = false;

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardLayoutClient>{children}</DashboardLayoutClient>;
}

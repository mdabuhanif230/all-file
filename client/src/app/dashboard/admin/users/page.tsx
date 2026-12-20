import type { Metadata } from "next";
import { AdminUsers } from "@/components/dashboard/AdminPages";

export const metadata: Metadata = { title: "Users" };
export const instant = false;

export default function AdminUsersPage() {
  return <AdminUsers />;
}

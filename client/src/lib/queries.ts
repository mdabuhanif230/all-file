"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  AdminStats,
  BuyerStats,
  Category,
  Creator,
  Order,
  Pagination,
  Product,
  ProductListResponse,
  Review,
  SellerApplication,
  SellerStats,
  SessionUser,
  AdminUser,
  PaymentRow,
  NotificationItem,
} from "@/lib/types";

/* ------------------------------- public ------------------------------- */

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get<{ categories: Category[] }>("/categories"),
    staleTime: 5 * 60_000,
  });
}

export function useProductList(params: Record<string, string | number | undefined>) {
  const key = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  return useQuery({
    queryKey: ["products", key],
    queryFn: () => api.get<ProductListResponse>("/products", { query: params }),
  });
}

export function useHomeList(kind: "featured" | "trending" | "recent" | "best-selling") {
  return useQuery({
    queryKey: ["products", kind],
    queryFn: () => api.get<{ products: Product[] }>(`/products/${kind}`),
    staleTime: 60_000,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => api.get<{ product: Product }>(`/products/${id}`),
    enabled: Boolean(id),
  });
}

export function useProductReviews(id: string) {
  return useQuery({
    queryKey: ["reviews", "product", id],
    queryFn: () =>
      api.get<{
        reviews: Review[];
        stats: { average: number; count: number };
        viewerReview: Review | null;
        viewerCanReview: boolean;
        pagination: Pagination;
      }>(`/reviews/product/${id}`),
    enabled: Boolean(id),
  });
}

export function useFeaturedReviews() {
  return useQuery({
    queryKey: ["reviews", "featured"],
    queryFn: () => api.get<{ reviews: Review[] }>("/reviews/featured"),
    staleTime: 60_000,
  });
}

export function useCreators() {
  return useQuery({
    queryKey: ["creators"],
    queryFn: () => api.get<{ creators: Creator[] }>("/creators"),
    staleTime: 60_000,
  });
}

export function useCreator(id: string) {
  return useQuery({
    queryKey: ["creator", id],
    queryFn: () =>
      api.get<{ creator: SessionUser & { _id?: string; stats: { productCount: number; totalSales: number; avgRating: number } }; products: Product[]; pagination: Pagination }>(
        `/creators/${id}`
      ),
    enabled: Boolean(id),
  });
}

export function usePlatformStats() {
  return useQuery({
    queryKey: ["stats", "platform"],
    queryFn: () =>
      api.get<{ stats: { products: number; sellers: number; buyers: number; orders: number } }>("/stats/platform"),
    staleTime: 5 * 60_000,
  });
}

/* -------------------------------- me --------------------------------- */

export function useMe() {
  return useQuery({
    queryKey: ["me-full"],
    queryFn: () => api.get<{ user: SessionUser }>("/me"),
    retry: false,
  });
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () =>
      api.get<{ notifications: NotificationItem[]; unreadCount: number }>("/notifications"),
    refetchInterval: 30_000,
    enabled,
  });
}

export function useMyOrders(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["orders", "mine", params],
    queryFn: () => api.get<{ orders: Order[]; pagination: Pagination }>("/orders", { query: params }),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => api.get<{ order: Order }>(`/orders/${id}`),
    enabled: Boolean(id),
  });
}

export function useMyReviews(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["reviews", "me", params],
    queryFn: () => api.get<{ reviews: Review[]; pagination: Pagination }>("/reviews/me", { query: params }),
  });
}

export function useWishlist() {
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get<{ products: Product[]; total: number }>("/wishlist"),
  });
}

export function useSellerApplication() {
  return useQuery({
    queryKey: ["seller-application"],
    queryFn: () => api.get<{ application: SellerApplication | null }>("/applications/me"),
    retry: false,
  });
}

/* ------------------------------ dashboards ---------------------------- */

export function useBuyerStats() {
  return useQuery({
    queryKey: ["stats", "buyer"],
    queryFn: () => api.get<BuyerStats>("/stats/buyer"),
  });
}

export function useSellerStats() {
  return useQuery({
    queryKey: ["stats", "seller"],
    queryFn: () => api.get<SellerStats>("/stats/seller"),
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["stats", "admin"],
    queryFn: () => api.get<AdminStats>("/stats/admin"),
  });
}

export function useMyProducts(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["seller", "products", params],
    queryFn: () =>
      api.get<{ products: Product[]; pagination: Pagination }>("/products/seller/products", { query: params }),
  });
}

export function useSellerSales(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["seller", "sales", params],
    queryFn: () =>
      api.get<{
        rows: Array<{
          orderId: string;
          orderNumber: string;
          date: string;
          product: { _id: string; name: string; thumbnail: string };
          quantity: number;
          gross: number;
          commission: number;
          net: number;
        }>;
        totals: { gross: number; commission: number; net: number };
        pagination: Pagination;
      }>("/sellers/sales", { query: params }),
  });
}

export function useSellerReviews(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["seller", "reviews", params],
    queryFn: () =>
      api.get<{ reviews: Review[]; myProducts: Array<{ _id: string; name?: string }>; pagination: Pagination }>(
        "/reviews/seller",
        { query: params }
      ),
  });
}

export function useAdminUsers(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["admin", "users", params],
    queryFn: () =>
      api.get<{ users: AdminUser[]; pagination: Pagination; roleCounts: Array<{ _id: string; count: number }> }>(
        "/admin/users",
        { query: params }
      ),
  });
}

export function useAdminOrders(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["admin", "orders", params],
    queryFn: () => api.get<{ orders: Order[]; pagination: Pagination }>("/orders/admin/orders", { query: params }),
  });
}

export function useAdminPayments(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["admin", "payments", params],
    queryFn: () => api.get<{ payments: PaymentRow[]; pagination: Pagination }>("/payments/admin/payments", { query: params }),
  });
}

export function useAdminProducts(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["admin", "products", params],
    queryFn: () =>
      api.get<{ products: Product[]; pagination: Pagination; byStatus: Array<{ _id: string; count: number }> }>(
        "/admin/products",
        { query: params }
      ),
  });
}

export function useAdminApplications(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["admin", "applications", params],
    queryFn: () =>
      api.get<{
        applications: SellerApplication[];
        counts: Array<{ _id: string; count: number }>;
        pagination: Pagination;
      }>("/admin/applications", { query: params }),
  });
}

export function useAdminReviews(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["admin", "reviews", params],
    queryFn: () => api.get<{ reviews: Review[]; pagination: Pagination }>("/reviews/admin", { query: params }),
  });
}

/* ------------------------------ mutations ----------------------------- */

export function useInvalidate(...keys: string[]) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: keys as [string, ...string[]] });
}

export function useToggleWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, add }: { productId: string; add: boolean }) =>
      add ? api.post(`/wishlist/${productId}`) : api.delete(`/wishlist/${productId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["wishlist"] });
      qc.invalidateQueries({ queryKey: ["product"] });
    },
  });
}

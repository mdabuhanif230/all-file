export type UserRole = "admin" | "seller" | "buyer";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isBlocked?: boolean;
  bio?: string;
  phone?: string;
  createdAt?: string;
  wishlist?: string[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  productCount?: number;
}

export interface Product {
  _id: string;
  name: string;
  seller: string;
  sellerName?: string;
  sellerInfo?: { _id: string; name: string; image?: string; bio?: string; role?: string } | null;
  category: string;
  categoryName: string;
  shortDescription: string;
  description?: string;
  thumbnail: string;
  previews: string[];
  price: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: string;
  status?: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  totalSales: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt?: string;
  isWishlisted?: boolean;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore?: boolean;
}

export interface ProductListResponse {
  success: boolean;
  products: Product[];
  pagination: Pagination;
}

export interface Review {
  _id: string;
  product: string;
  reviewer: string;
  reviewerName: string;
  productName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
  isRemoved?: boolean;
  removalReason?: string;
  viewerOwns?: boolean;
  productInfo?: { _id: string; name: string; thumbnail: string };
}

export interface OrderItem {
  _id: string;
  product: string;
  seller: string;
  title: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  quantity: number;
  gross: number;
  commission: number;
  net: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  buyer: string | { _id: string; name: string; email: string; image?: string; role?: string };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "cancelled";
  payment: {
    gateway: string;
    paymentIntentId?: string;
    transactionId?: string;
    status: "unpaid" | "paid" | "failed" | "refunded";
    paidAt?: string | null;
    cardBrand?: string;
    last4?: string;
  };
  createdAt: string;
}

export interface SellerApplication {
  _id: string;
  user: string | { _id: string; name: string; email: string; image?: string; role?: string; createdAt?: string };
  storeName: string;
  storeDescription: string;
  contactPhone?: string;
  website?: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isBlocked: boolean;
  createdAt: string;
  bio?: string;
  phone?: string;
}

export interface PaymentRow {
  _id: string;
  transactionId: string;
  orderNumber: string;
  buyer: { _id: string; name: string; email: string } | string;
  gateway: string;
  amount: number;
  currency: string;
  status: string;
  orderStatus: string;
  cardBrand?: string;
  last4?: string;
  validatedAt?: string | null;
  createdAt: string;
  itemCount: number;
}

export interface Creator {
  _id: string;
  productCount: number;
  totalSales: number;
  avgRating: number;
  user: { name: string; image?: string; bio?: string; createdAt?: string };
}

export interface MonthPoint {
  month: string;
  [key: string]: string | number;
}

export interface BuyerStats {
  stats: {
    totalPurchases: number;
    totalSpent: number;
    totalItems: number;
    downloadableProducts: number;
    totalReviews: number;
  };
  recentPurchases: Order[];
}

export interface SellerStats {
  stats: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    totalSales: number;
    grossSales: number;
    estimatedEarnings: number;
    commission: number;
    averageRating: number;
    ratedProducts: number;
  };
  monthly: MonthPoint[];
  bestSellers: Product[];
}

export interface AdminStats {
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalAdmins: number;
    totalProducts: number;
    pendingApprovals: number;
    totalOrders: number;
    grossRevenue: number;
    platformCommission: number;
    pendingSellerApplications: number;
  };
  monthly: MonthPoint[];
  registrations: MonthPoint[];
  categoryDistribution: Array<{ _id: string; value: number }>;
  roleCounts: Array<{ role: UserRole; count: number }>;
}

export interface NotificationItem {
  _id: string;
  recipient: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "order" | "application" | "product";
  href?: string;
  read: boolean;
  createdAt: string;
}

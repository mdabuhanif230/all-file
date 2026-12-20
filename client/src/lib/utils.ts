import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function safeRedirectPath(value?: string | null) {
  if (!value?.startsWith("/") || value.startsWith("//")) return null;

  try {
    const url = new URL(value, "https://pixelmart.invalid");
    if (url.origin !== "https://pixelmart.invalid") return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function formatMoney(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount ?? 0);
}

export function formatDate(value?: string | Date | null, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...opts,
  });
}

export function formatMonth(key: string) {
  const [y, m] = key.split("-").map(Number);
  if (!y || !m) return key;
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short" });
}

export function timeAgo(value: string | Date) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  const intervals: Array<[number, string]> = [
    [31536000, "y"],
    [2592000, "mo"],
    [86400, "d"],
    [3600, "h"],
    [60, "m"],
  ];
  for (const [size, label] of intervals) {
    const count = Math.floor(seconds / size);
    if (count >= 1) return `${count}${label} ago`;
  }
  return "just now";
}

export function effectivePrice(product: { price: number; discountPrice?: number | null }) {
  return product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
}

export function discountPercent(product: { price: number; discountPrice?: number | null }) {
  if (!product.discountPrice || product.discountPrice <= 0 || product.discountPrice >= product.price) return 0;
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
}

export function initials(name?: string) {
  return (name ?? "U")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Password rule used by register + profile forms (assignment requirement). */
export const PASSWORD_RULES = {
  test: (value: string) => /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(value),
  message: "Password needs an uppercase letter, a lowercase letter and at least 6 characters.",
};

export function queryString(params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  });
  return search.toString();
}

/** Server-safe absolute URL for media stored on the API host or a remote CDN. */
export function mediaUrlSafe(path?: string | null): string {
  if (!path) return "";
  if (/^(https?:)?\/\//.test(path) || path.startsWith("data:") || path.startsWith("blob:")) return path;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/api\/?$/, "");
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
}

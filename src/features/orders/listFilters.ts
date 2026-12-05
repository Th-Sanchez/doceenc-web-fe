import type { OrderPaymentStatus, OrderStatus } from "@/api/types";

const statuses: OrderStatus[] = ["PENDING", "CONFIRMED", "DELIVERED", "CANCELLED"];
const paymentFilters = ["UNPAID", "PARTIAL", "PAID", "OPEN"] as const;
export type OrderPaymentFilter = (typeof paymentFilters)[number];

export interface OrderListShortcut {
  status?: OrderStatus;
  paymentStatus?: OrderPaymentFilter;
  deliveryFrom?: string;
  deliveryTo?: string;
}

/** Link to the orders list already filtered; the dates come from the API, never computed here. */
export function orderListHref(shortcut: OrderListShortcut): string {
  const params = new URLSearchParams();
  if (shortcut.status) params.set("status", shortcut.status);
  if (shortcut.paymentStatus) params.set("paymentStatus", shortcut.paymentStatus);
  if (shortcut.deliveryFrom) params.set("deliveryFrom", shortcut.deliveryFrom);
  if (shortcut.deliveryTo) params.set("deliveryTo", shortcut.deliveryTo);
  const query = params.toString();
  return query ? `/orders?${query}` : "/orders";
}

export function parseOrderListShortcut(params: URLSearchParams): OrderListShortcut {
  const status = params.get("status");
  const paymentStatus = params.get("paymentStatus");
  return {
    status: statuses.find((candidate) => candidate === status),
    paymentStatus: paymentFilters.find((candidate) => candidate === paymentStatus),
    deliveryFrom: params.get("deliveryFrom") ?? undefined,
    deliveryTo: params.get("deliveryTo") ?? undefined,
  };
}

export function toPaymentStatusQuery(filter: OrderPaymentFilter | ""): OrderPaymentStatus[] | undefined {
  if (!filter) return undefined;
  if (filter === "OPEN") return ["UNPAID", "PARTIAL"];
  return [filter];
}
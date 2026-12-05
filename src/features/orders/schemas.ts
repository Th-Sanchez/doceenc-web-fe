import type { OrderFulfillmentType } from "@/api/types";

export interface OrderDraft {
  customerId: string;
  fulfillmentType: OrderFulfillmentType;
  deliveryAddress: string;
  deliveryDate: string;
  deliveryFee: string;
  discount: string;
  notes: string;
  items: { productId: string; quantity: number }[];
}

export const emptyOrderDraft: OrderDraft = {
  customerId: "",
  fulfillmentType: "PICKUP",
  deliveryAddress: "",
  deliveryDate: "",
  deliveryFee: "",
  discount: "",
  notes: "",
  items: [],
};

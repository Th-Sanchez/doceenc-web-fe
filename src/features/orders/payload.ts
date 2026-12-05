import { z } from "zod";
import type { OrderInput } from "@/api/types";
import { messages } from "@/i18n/messages";
import { parseDecimal } from "@/lib/decimal";
import type { OrderDraft } from "./schemas";

const t = messages.orders.form;

export function parseOptionalMoney(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const parsed = parseDecimal(trimmed);
  if (parsed === null || parsed < 0 || Number(parsed.toFixed(2)) !== parsed) return null;
  return parsed;
}

export function toOrderInput(values: OrderDraft): OrderInput {
  const deliveryAddress = values.fulfillmentType === "DELIVERY" ? values.deliveryAddress.trim() : "";
  const notes = values.notes.trim();
  const deliveryFee = values.fulfillmentType === "DELIVERY" ? (parseOptionalMoney(values.deliveryFee) ?? 0) : 0;
  const discount = parseOptionalMoney(values.discount) ?? 0;

  return {
    customerId: values.customerId,
    fulfillmentType: values.fulfillmentType,
    items: values.items.map(({ productId, quantity }) => ({ productId, quantity })),
    ...(deliveryAddress ? { deliveryAddress } : {}),
    ...(values.deliveryDate ? { deliveryDate: values.deliveryDate } : {}),
    ...(deliveryFee > 0 ? { deliveryFee } : {}),
    ...(discount > 0 ? { discount } : {}),
    ...(notes ? { notes } : {}),
  };
}

export function validateOrderDraft(values: OrderDraft) {
  return orderDraftSchema.safeParse(values);
}

const orderDraftSchema = z
  .object({
    customerId: z.string().min(1, t.required),
    fulfillmentType: z.enum(["PICKUP", "DELIVERY"]),
    deliveryAddress: z.string(),
    deliveryDate: z.string(),
    deliveryFee: z.string(),
    discount: z.string(),
    notes: z.string(),
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          quantity: z.number().int().positive(t.quantityInvalid),
        }),
      )
      .min(1, t.noItems),
  })
  .superRefine((values, ctx) => {
    if (values.fulfillmentType === "DELIVERY" && !values.deliveryAddress.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["deliveryAddress"],
        message: t.required,
      });
    }
    if (values.fulfillmentType === "DELIVERY" && parseOptionalMoney(values.deliveryFee) === null) {
      ctx.addIssue({
        code: "custom",
        path: ["deliveryFee"],
        message: t.moneyInvalid,
      });
    }
    if (parseOptionalMoney(values.discount) === null) {
      ctx.addIssue({
        code: "custom",
        path: ["discount"],
        message: t.moneyInvalid,
      });
    }
  });

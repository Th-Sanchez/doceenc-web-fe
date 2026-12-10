import { z } from "zod";
import { ApiError } from "@/api/problem";
import type { OrderInput } from "@/api/types";
import { messageForError, messageForFieldError, messages } from "@/i18n/messages";
import { parseDecimal } from "@/lib/decimal";
import type { OrderDraft } from "./schemas";

const t = messages.orders.form;
const MAX_MONEY = 9_999_999_999.99;

export function parseOptionalMoney(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const parsed = parseDecimal(trimmed);
  if (parsed === null || parsed < 0 || parsed > MAX_MONEY || Number(parsed.toFixed(2)) !== parsed) return null;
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

const ORDER_FIELD_MAP: Record<string, keyof OrderDraft> = {
  customerId: "customerId",
  fulfillmentType: "fulfillmentType",
  deliveryAddress: "deliveryAddress",
  deliveryDate: "deliveryDate",
  deliveryFee: "deliveryFee",
  discount: "discount",
  notes: "notes",
  items: "items",
};

const ORDER_CODE_MAP: Record<string, keyof OrderDraft> = {
  DELIVERY_ADDRESS_REQUIRED: "deliveryAddress",
  DELIVERY_DATE_REQUIRED: "deliveryDate",
  DISCOUNT_EXCEEDS_TOTAL: "discount",
  ORDER_ITEMS_REQUIRED: "items",
  DUPLICATE_ORDER_ITEM: "items",
  CUSTOMER_NOT_FOUND: "customerId",
  ARCHIVED_CUSTOMER_NOT_ALLOWED: "customerId",
};

export function mapOrderServerErrors(error: unknown): {
  fieldErrors: Record<string, string>;
  formError: string | null;
} {
  if (!(error instanceof ApiError)) {
    return { fieldErrors: {}, formError: messageForError(error) };
  }
  const fieldErrors: Record<string, string> = {};
  const unmapped = new Set<string>();
  let placed = false;

  for (const { field, code } of error.fieldErrors) {
    const normalizedField = field.startsWith("items[") ? "items" : field;
    const target = ORDER_FIELD_MAP[normalizedField];
    if (target) {
      fieldErrors[target] = messageForFieldError(code);
      placed = true;
    } else {
      unmapped.add(messageForFieldError(code));
    }
  }

  const byCode = error.code ? ORDER_CODE_MAP[error.code] : undefined;
  if (byCode) {
    fieldErrors[byCode] = messageForError(error);
    placed = true;
  }

  if (placed) {
    return { fieldErrors, formError: unmapped.size > 0 ? [...unmapped].join(" ") : null };
  }
  return { fieldErrors: {}, formError: messageForError(error) };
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
    } else if (values.fulfillmentType === "DELIVERY" && values.deliveryAddress.trim().length > 255) {
      ctx.addIssue({
        code: "custom",
        path: ["deliveryAddress"],
        message: t.maxCharacters(255),
      });
    }
    if (values.notes.trim().length > 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["notes"],
        message: t.maxCharacters(1000),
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

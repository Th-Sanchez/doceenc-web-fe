import { z } from "zod";
import { messages } from "@/i18n/messages";
import { decimalField } from "@/lib/decimal-field";

const v = messages.validation;
const pv = messages.recipeForm.prepValidation;

const name = z.string().trim().min(1, v.required).max(120, v.textTooLong);
const categoryId = z.string().min(1, v.categoryRequired);

/** Used for the yield and for every line; 4 decimals and the same ceiling as the ingredient package. */
const quantity = decimalField({
  min: 0.0001,
  max: 999_999.9999,
  decimals: 4,
  minMessage: v.quantityMin,
  maxMessage: v.quantityMax,
});

const MAX_INTEGER = 99_999;

export const PREP_TIME_UNITS = ["MINUTES", "HOURS"] as const;
export type PrepTimeUnit = (typeof PREP_TIME_UNITS)[number];

const prepHours = decimalField({
  min: 0.01,
  max: 1666.65,
  decimals: 2,
  minMessage: pv.min,
  maxMessage: pv.max,
});

function parsePrepMinutes(text: string, unit: PrepTimeUnit): { minutes: number | null; error?: string } {
  const trimmed = text.trim();
  if (trimmed === "") return { minutes: null };

  if (unit === "MINUTES") {
    const value = /^\d+$/.test(trimmed) ? Number(trimmed) : null;
    if (value === null) return { minutes: null, error: v.integerInvalid };
    if (value < 1) return { minutes: null, error: v.integerMin };
    if (value > MAX_INTEGER) return { minutes: null, error: v.integerMax(MAX_INTEGER) };
    return { minutes: value };
  }

  const parsed = prepHours.safeParse(trimmed);
  if (!parsed.success) {
    return { minutes: null, error: parsed.error.issues[0]?.message ?? v.decimalInvalid };
  }
  const minutes = Math.round(parsed.data * 60);
  if (minutes < 1) return { minutes: null, error: pv.min };
  if (minutes > MAX_INTEGER) return { minutes: null, error: pv.max };
  return { minutes };
}

/** Optional whole number typed as text: blank becomes null. */
const optionalInteger = z
  .string()
  .trim()
  .transform((text, ctx) => {
    if (text === "") return null;
    const value = /^\d+$/.test(text) ? Number(text) : null;
    const problem =
      value === null ? v.integerInvalid
      : value < 1 ? v.integerMin
      : value > MAX_INTEGER ? v.integerMax(MAX_INTEGER)
      : null;
    if (problem !== null || value === null) {
      ctx.addIssue({ code: "custom", message: problem ?? v.integerInvalid });
      return z.NEVER;
    }
    return value;
  });

const item = z.object({ ingredientId: z.string().min(1, v.required), quantity });

const hasUniqueIngredients = (lines: { ingredientId: string }[]) =>
  new Set(lines.map((line) => line.ingredientId)).size === lines.length;

const items = z.array(item).min(1, v.itemsRequired).refine(hasUniqueIngredients, v.duplicateItem);

export const createSchema = z
  .object({
    name,
    categoryId,
    yieldQuantity: quantity,
    yieldUnit: z.enum(["GRAM", "MILLILITER", "UNIT"]),
    prepTimeMinutes: z.string(),
    prepTimeUnit: z.enum(PREP_TIME_UNITS).optional().default("MINUTES"),
    shelfLifeDays: optionalInteger,
    items,
  })
  .transform((data, ctx) => {
    const prep = parsePrepMinutes(data.prepTimeMinutes, data.prepTimeUnit);
    if (prep.error) {
      ctx.addIssue({ code: "custom", path: ["prepTimeMinutes"], message: prep.error });
      return z.NEVER;
    }
    return {
      name: data.name,
      categoryId: data.categoryId,
      yieldQuantity: data.yieldQuantity,
      yieldUnit: data.yieldUnit,
      prepTimeMinutes: prep.minutes,
      shelfLifeDays: data.shelfLifeDays,
      items: data.items,
    };
  });

/**
 * What the live cost needs: it may run with no lines yet (the server answers zeros) but never
 * with a half filled one, so an incomplete form simply yields no request.
 */
export const simulationSchema = z.object({
  yieldQuantity: quantity,
  items: z.array(item).refine(hasUniqueIngredients, v.duplicateItem),
});

export type CreateRecipeFormInput = z.input<typeof createSchema>;
export type CreateRecipeFormValues = z.output<typeof createSchema>;
export type SimulationFormInput = z.input<typeof simulationSchema>;
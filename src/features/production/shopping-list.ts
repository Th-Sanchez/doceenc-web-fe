import type { ProductionPlan, ProductionShoppingIngredient } from "@/api/types";
import { messages } from "@/i18n/messages";
import { formatDate, formatMoney, formatQuantity, toIsoDate } from "@/lib/format";

export type PeriodPreset = "today" | "tomorrow" | "week" | "next7";

export interface DateRange {
  from: string;
  to: string;
}

export function dateRangeForPreset(preset: PeriodPreset, now: Date = new Date()): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (preset === "today") {
    const iso = toIsoDate(start);
    return { from: iso, to: iso };
  }
  if (preset === "tomorrow") {
    const tomorrow = new Date(start);
    tomorrow.setDate(start.getDate() + 1);
    const iso = toIsoDate(tomorrow);
    return { from: iso, to: iso };
  }
  if (preset === "next7") {
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { from: toIsoDate(start), to: toIsoDate(end) };
  }
  // "week": today through coming Sunday (matches backend default and DashboardPeriods)
  const dayOfWeek = start.getDay(); // 0 = Sunday
  const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  const sunday = new Date(start);
  sunday.setDate(start.getDate() + daysUntilSunday);
  return { from: toIsoDate(start), to: toIsoDate(sunday) };
}

export interface ShoppingCategoryGroup {
  categoryName: string;
  items: ProductionShoppingIngredient[];
}

export function groupShoppingByCategory(items: ProductionShoppingIngredient[]): ShoppingCategoryGroup[] {
  const groups = new Map<string, ProductionShoppingIngredient[]>();
  for (const item of items) {
    const list = groups.get(item.categoryName);
    if (list) {
      list.push(item);
    } else {
      groups.set(item.categoryName, [item]);
    }
  }
  return Array.from(groups, ([categoryName, groupItems]) => ({ categoryName, items: groupItems }));
}

export function buildShoppingListText(plan: ProductionPlan, checkedIds: ReadonlySet<string>): string {
  const t = messages.production.shopping;
  const remaining = plan.ingredients.filter((item) => !checkedIds.has(item.ingredientId));
  const source = remaining.length > 0 ? remaining : plan.ingredients;
  const groups = groupShoppingByCategory(source);
  const purchaseTotal = source.reduce((acc, item) => acc + item.estimatedPurchaseCost, 0);

  const lines: string[] = [t.clipboardHeader(formatDate(plan.from), formatDate(plan.to)), ""];

  for (const group of groups) {
    lines.push(`*${group.categoryName}*`);
    for (const item of group.items) {
      const brand = item.brandSupplier ? ` (${item.brandSupplier})` : "";
      const qty = formatQuantity(item.quantityNeeded, item.baseUnit);
      const pkg = t.packages(item.packagesToBuy, formatQuantity(item.packageQuantity, item.baseUnit));
      lines.push(`- ${item.ingredientName}${brand}: ${qty} — ${pkg}`);
    }
    lines.push("");
  }

  lines.push(t.clipboardFooter(formatMoney(purchaseTotal)));
  return lines.join("\n").trim();
}

import {
  AlertTriangle,
  BookOpen,
  Check,
  ChefHat,
  ClipboardList,
  Clock3,
  Copy,
  Package,
  ShoppingBasket,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import type { ProductionPlan, ProductionShoppingIngredient } from "@/api/types";
import { Chip } from "@/components/Chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { messageForError, messages } from "@/i18n/messages";
import { OrdersPillarNav } from "@/layout/PillarNav";
import { formatBatchUnits, formatDate, formatDuration, formatMoney, formatQuantity } from "@/lib/format";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useProductionPlan } from "../queries";
import { buildShoppingListText, dateRangeForPreset, groupShoppingByCategory, type PeriodPreset } from "../shopping-list";

const t = messages.production;
const PRESETS: PeriodPreset[] = ["today", "tomorrow", "week", "next7"];

function SummaryCards({ plan }: { plan: ProductionPlan }) {
  const { summary } = plan;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.orders}</span>
          <ClipboardList aria-hidden className="size-4 text-primary" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-foreground">{summary.ordersCount}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t.summary.units(summary.totalUnits)}</p>
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.prepTime}</span>
          <Clock3 aria-hidden className="size-4 text-primary" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-foreground">
          {summary.estimatedPrepMinutes > 0 ? formatDuration(summary.estimatedPrepMinutes) : "—"}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {summary.estimatedPrepMinutes > 0 ? `${formatDate(plan.from)} – ${formatDate(plan.to)}` : t.summary.noPrepTime}
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.usageCost}</span>
          <Package aria-hidden className="size-4 text-primary" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-foreground">{formatMoney(summary.estimatedUsageCost)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {plan.ingredients.length} {plan.ingredients.length === 1 ? "insumo" : "insumos"}
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.purchaseCost}</span>
          <Wallet aria-hidden className="size-4 text-primary" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-primary">{formatMoney(summary.estimatedPurchaseCost)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t.summary.purchaseHint}</p>
      </div>
    </div>
  );
}

function ProduceView({ plan }: { plan: ProductionPlan }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <ChefHat aria-hidden className="size-5 text-primary" />
              {t.recipes.title}
            </h2>
            <p className="text-xs text-muted-foreground">{t.recipes.subtitle}</p>
          </div>
          <span className="rounded-full bg-[#efece6] px-2.5 py-1 text-xs font-semibold text-foreground">
            {plan.recipes.length}
          </span>
        </div>

        <ul className="divide-y">
          {plan.recipes.map((recipe) => (
            <li key={recipe.recipeId} className="flex flex-col gap-2 py-3 first:pt-1 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/recipes/${recipe.recipeId}`}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {recipe.recipeName}
                    </Link>
                    {!recipe.active && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        {t.recipes.archivedTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t.recipes.yieldNeeded(
                      formatQuantity(recipe.totalYieldNeeded, recipe.yieldUnit),
                      formatQuantity(recipe.yieldQuantity, recipe.yieldUnit),
                    )}
                  </p>
                </div>

                <span className="rounded-full bg-[#f4e9e1] px-3 py-1 text-xs font-bold text-[#b85d3b]">
                  {t.recipes.wholeBatches(recipe.wholeBatches)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>{t.recipes.exactBatches(formatBatchUnits(recipe.exactBatches))}</span>
                {recipe.estimatedPrepMinutes !== null && (
                  <span className="inline-flex items-center gap-1">
                    <Clock3 aria-hidden className="size-3.5" />
                    {formatDuration(recipe.estimatedPrepMinutes)}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <BookOpen aria-hidden className="size-5 text-primary" />
              {t.products.title}
            </h2>
            <p className="text-xs text-muted-foreground">{t.products.subtitle}</p>
          </div>
          <span className="rounded-full bg-[#efece6] px-2.5 py-1 text-xs font-semibold text-foreground">
            {plan.products.length}
          </span>
        </div>

        <ul className="divide-y">
          {plan.products.map((product) => (
            <li key={product.productId} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/products/${product.productId}/edit`}
                    className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                  >
                    {product.productName}
                  </Link>
                  {!product.active && (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {t.products.archivedTag}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {product.recipeName} · {t.products.ordersCount(product.ordersCount)}
                </p>
              </div>
              <span className="shrink-0 rounded-xl bg-[#efece6] px-3 py-1.5 font-display text-base font-bold text-foreground">
                {product.totalQuantity}×
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ShoppingRow({
  item,
  checked,
  onToggle,
}: {
  item: ProductionShoppingIngredient;
  checked: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <li className="py-3 first:pt-1 last:pb-0">
      <label className="flex cursor-pointer items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={item.ingredientName}
          onClick={() => onToggle(item.ingredientId)}
          className={cn(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            checked ? "border-primary bg-primary text-primary-foreground" : "border-[#d8cfc6] bg-background",
          )}
        >
          {checked && <Check aria-hidden className="size-3.5" />}
        </button>

        <div className={cn("min-w-0 flex-1 transition-opacity", checked && "opacity-55")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span className={cn("font-semibold text-foreground", checked && "line-through")}>
                {item.ingredientName}
              </span>
              {item.brandSupplier && (
                <span className="ml-1.5 text-xs text-muted-foreground">· {item.brandSupplier}</span>
              )}
              {!item.active && (
                <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {t.shopping.archivedTag}
                </span>
              )}
            </div>

            <span className="rounded-full bg-[#efece6] px-2.5 py-0.5 text-xs font-bold text-foreground">
              {t.shopping.packages(item.packagesToBuy, formatQuantity(item.packageQuantity, item.baseUnit))}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>{t.shopping.needed(formatQuantity(item.quantityNeeded, item.baseUnit))}</span>
            <span>{t.shopping.usageCost(formatMoney(item.estimatedUsageCost))}</span>
            <span className="font-medium text-foreground">{t.shopping.purchaseCost(formatMoney(item.estimatedPurchaseCost))}</span>
          </div>
        </div>
      </label>
    </li>
  );
}

function ShoppingView({
  plan,
  checkedIds,
  onToggle,
  onClearChecks,
}: {
  plan: ProductionPlan;
  checkedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onClearChecks: () => void;
}) {
  const groups = useMemo(() => groupShoppingByCategory(plan.ingredients), [plan.ingredients]);
  const checkedCount = useMemo(
    () => plan.ingredients.filter((i) => checkedIds.has(i.ingredientId)).length,
    [plan.ingredients, checkedIds],
  );

  const handleCopy = async () => {
    const text = buildShoppingListText(plan, checkedIds);
    try {
      await navigator.clipboard.writeText(text);
      toast.success(messages.toast.shoppingListCopied);
    } catch {
      toast.error(t.shopping.copyError);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <ShoppingBasket aria-hidden className="size-5 text-primary" />
            {t.shopping.title}
          </h2>
          <p className="text-xs text-muted-foreground">{t.shopping.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {checkedCount > 0 && (
            <>
              <span className="text-xs font-medium text-muted-foreground">
                {t.shopping.checkedProgress(checkedCount, plan.ingredients.length)}
              </span>
              <Button type="button" variant="ghost" size="sm" onClick={onClearChecks}>
                {t.shopping.clearChecks}
              </Button>
            </>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()}>
            <Copy aria-hidden className="size-4" />
            {t.shopping.copy}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.categoryName} className="flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{group.categoryName}</h3>
            <ul className="divide-y rounded-xl border bg-[#faf9f6] px-3.5 py-1">
              {group.items.map((item) => (
                <ShoppingRow
                  key={item.ingredientId}
                  item={item}
                  checked={checkedIds.has(item.ingredientId)}
                  onToggle={onToggle}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ProductionPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<"produce" | "shopping">("produce");
  const [checkedByScope, setCheckedByScope] = useState<Record<string, string[]>>({});

  const defaultWeek = useMemo(() => dateRangeForPreset("week"), []);
  const from = searchParams.get("from") ?? defaultWeek.from;
  const to = searchParams.get("to") ?? defaultWeek.to;
  const includePending = searchParams.get("includePending") === "true";

  const isInvalidRange = Boolean(from && to && from > to);
  const query = useProductionPlan({ from, to, includePending }, !isInvalidRange);

  const scopeKey = `${from}:${to}:${includePending}`;
  const checkedIds = useMemo(() => new Set(checkedByScope[scopeKey] ?? []), [checkedByScope, scopeKey]);

  const updateParams = (updates: { from?: string; to?: string; includePending?: boolean }) => {
    const next = new URLSearchParams(searchParams);
    const nextFrom = updates.from ?? from;
    const nextTo = updates.to ?? to;
    const nextPending = updates.includePending ?? includePending;
    next.set("from", nextFrom);
    next.set("to", nextTo);
    if (nextPending) {
      next.set("includePending", "true");
    } else {
      next.delete("includePending");
    }
    setSearchParams(next, { replace: true });
  };

  const applyPreset = (preset: PeriodPreset) => {
    const range = dateRangeForPreset(preset);
    updateParams({ from: range.from, to: range.to });
  };

  const activePreset = useMemo(() => {
    for (const preset of PRESETS) {
      const range = dateRangeForPreset(preset);
      if (range.from === from && range.to === to) return preset;
    }
    return null;
  }, [from, to]);

  const toggleChecked = (ingredientId: string) => {
    setCheckedByScope((prev) => {
      const current = new Set(prev[scopeKey] ?? []);
      if (current.has(ingredientId)) {
        current.delete(ingredientId);
      } else {
        current.add(ingredientId);
      }
      return { ...prev, [scopeKey]: [...current] };
    });
  };

  const clearChecks = () => {
    setCheckedByScope((prev) => ({ ...prev, [scopeKey]: [] }));
  };

  return (
    <div className="flex flex-col gap-5">
      <OrdersPillarNav />

      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.subtitle}</p>
        </div>
        <Button variant="outline" className="self-start sm:self-auto" onClick={() => navigate("/orders")}>
          <ClipboardList aria-hidden className="size-4" />
          {t.viewOrders}
        </Button>
      </header>

      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Chip key={preset} selected={activePreset === preset} onClick={() => applyPreset(preset)}>
              {t.presets[preset]}
            </Chip>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            {t.filters.from}
            <Input
              type="date"
              aria-label={t.filters.from}
              value={from}
              onChange={(event) => updateParams({ from: event.currentTarget.value })}
              className="rounded-xl bg-[#efece6]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            {t.filters.to}
            <Input
              type="date"
              aria-label={t.filters.to}
              value={to}
              onChange={(event) => updateParams({ to: event.currentTarget.value })}
              className="rounded-xl bg-[#efece6]"
            />
          </label>
          <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-xl bg-[#efece6] px-3 text-sm font-medium text-foreground">
            <Switch
              checked={includePending}
              onCheckedChange={(checked) => updateParams({ includePending: checked })}
              aria-label={t.filters.includePending}
            />
            <span>{t.filters.includePending}</span>
          </label>
        </div>

        {isInvalidRange && (
          <p role="alert" className="text-sm text-destructive">
            {t.filters.invalidRange}
          </p>
        )}
      </section>

      {!isInvalidRange && query.isPending ? (
        <div role="status" aria-label={messages.loading} className="h-64 animate-pulse rounded-2xl bg-card" />
      ) : !isInvalidRange && query.error ? (
        <div role="alert" className="rounded-2xl border bg-card p-6 text-center">
          <p className="text-sm text-destructive">{messageForError(query.error) || t.loadError}</p>
          <Button variant="outline" className="mt-3" onClick={() => void query.refetch()}>
            {t.retry}
          </Button>
        </div>
      ) : query.data ? (
        <>
          {query.data.summary.undatedOrdersCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
              <span className="flex items-center gap-2">
                <AlertTriangle aria-hidden className="size-4 shrink-0 text-amber-700" />
                {t.undatedNotice(query.data.summary.undatedOrdersCount)}
              </span>
              <Link to="/orders?status=PENDING" className="font-semibold text-amber-900 underline">
                {t.viewOrders}
              </Link>
            </div>
          )}

          {query.data.summary.ordersCount === 0 ? (
            <div className="rounded-2xl border border-dashed bg-card p-8 text-center">
              <ChefHat aria-hidden className="mx-auto size-10 text-muted-foreground/60" />
              <h2 className="mt-3 font-display text-lg font-semibold">{t.empty.title}</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                {includePending ? t.empty.descriptionWithPending : t.empty.description}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {!includePending && (
                  <Button variant="outline" onClick={() => updateParams({ includePending: true })}>
                    {t.empty.includePendingAction}
                  </Button>
                )}
                <Button onClick={() => navigate("/orders")}>{t.empty.openOrders}</Button>
              </div>
            </div>
          ) : (
            <>
              <SummaryCards plan={query.data} />

              <div role="tablist" aria-label={t.title} className="flex flex-wrap gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "produce"}
                  onClick={() => setActiveTab("produce")}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeTab === "produce"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-foreground hover:bg-muted",
                  )}
                >
                  {t.tabs.produce}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "shopping"}
                  onClick={() => setActiveTab("shopping")}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeTab === "shopping"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-foreground hover:bg-muted",
                  )}
                >
                  {t.tabs.shopping(query.data.ingredients.length)}
                </button>
              </div>

              {activeTab === "produce" ? (
                <ProduceView plan={query.data} />
              ) : (
                <ShoppingView
                  plan={query.data}
                  checkedIds={checkedIds}
                  onToggle={toggleChecked}
                  onClearChecks={clearChecks}
                />
              )}
            </>
          )}
        </>
      ) : null}
    </div>
  );
}

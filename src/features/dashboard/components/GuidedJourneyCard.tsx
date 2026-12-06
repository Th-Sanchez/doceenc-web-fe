import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { api } from "@/api/client";
import { unwrap } from "@/api/unwrap";
import { messages } from "@/i18n/messages";
import { cn } from "@/lib/utils";

const t = messages.dashboard.journey;

type CatalogCounts = {
  ingredients: number;
  recipes: number;
  products: number;
};

function useJourneyCatalogCounts() {
  return useQuery<CatalogCounts>({
    queryKey: ["dashboard", "journey-counts"],
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      const [ingredients, recipes, products] = await Promise.all([
        unwrap(api.GET("/api/v1/ingredients")),
        unwrap(api.GET("/api/v1/recipes")),
        unwrap(api.GET("/api/v1/products")),
      ]);
      return {
        ingredients: ingredients.filter((item) => item.active).length,
        recipes: recipes.filter((item) => item.active).length,
        products: products.filter((item) => item.active).length,
      };
    },
  });
}

type JourneyStep = {
  key: string;
  number: string;
  title: string;
  description: string;
  actionLabel: string;
  actionTo: string;
  doneTo: string;
  done: boolean;
};

export function GuidedJourneyCard({ hasOrders }: { hasOrders: boolean }) {
  const counts = useJourneyCatalogCounts();
  const [userExpanded, setUserExpanded] = useState<boolean | null>(null);

  if (!counts.data) return null;

  const { ingredients, recipes, products } = counts.data;
  const steps: JourneyStep[] = [
    {
      key: "ingredients",
      number: "1",
      title: t.steps.ingredientsTitle,
      description: ingredients > 0 ? t.steps.ingredientsDone(ingredients) : t.steps.ingredientsTodo,
      actionLabel: t.steps.ingredientsAction,
      actionTo: "/ingredients/new",
      doneTo: "/ingredients",
      done: ingredients > 0,
    },
    {
      key: "recipes",
      number: "2",
      title: t.steps.recipesTitle,
      description: recipes > 0 ? t.steps.recipesDone(recipes) : t.steps.recipesTodo,
      actionLabel: t.steps.recipesAction,
      actionTo: "/recipes/new",
      doneTo: "/recipes",
      done: recipes > 0,
    },
    {
      key: "products",
      number: "3",
      title: t.steps.productsTitle,
      description: products > 0 ? t.steps.productsDone(products) : t.steps.productsTodo,
      actionLabel: t.steps.productsAction,
      actionTo: "/products/new",
      doneTo: "/products",
      done: products > 0,
    },
    {
      key: "orders",
      number: "4",
      title: t.steps.ordersTitle,
      description: hasOrders ? t.steps.ordersDone : t.steps.ordersTodo,
      actionLabel: t.steps.ordersAction,
      actionTo: "/orders/new",
      doneTo: "/orders",
      done: hasOrders,
    },
  ];

  const completedCount = steps.filter((step) => step.done).length;
  const allDone = completedCount === steps.length;
  const nextIndex = steps.findIndex((step) => !step.done);
  const expanded = userExpanded ?? !allDone;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  if (!expanded) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ece7e1] bg-card px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2.5 text-sm">
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full",
              allDone ? "bg-[#e7f3ee] text-[#2a6f52]" : "bg-[#f4e9e1] text-[#b85d3b]",
            )}
          >
            {allDone ? <Check aria-hidden className="size-4" /> : <Sparkles aria-hidden className="size-4" />}
          </span>
          <span className="font-semibold text-foreground">
            {allDone ? t.completedPill : `${t.title} · ${t.progress(completedCount, steps.length)}`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setUserExpanded(true)}
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t.show}
          <ChevronDown aria-hidden className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="guided-journey-title"
      className="flex flex-col gap-4 rounded-2xl border border-[#ece7e1] bg-card p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 id="guided-journey-title" className="font-display text-lg font-semibold text-foreground">
            {t.title}
          </h2>
          <span className="rounded-full bg-[#f4e9e1] px-2.5 py-0.5 text-xs font-semibold text-[#b85d3b]">
            {t.progress(completedCount, steps.length)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setUserExpanded(false)}
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t.hide}
          <ChevronUp aria-hidden className="size-3.5" />
        </button>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#efece6]">
        <div
          className={cn("h-full rounded-full transition-all", allDone ? "bg-[#2a6f52]" : "bg-[#b85d3b]")}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ol className="grid gap-2.5 lg:grid-cols-4 lg:gap-3">
        {steps.map((step, index) => {
          const isNext = index === nextIndex;
          return (
            <li
              key={step.key}
              className={cn(
                "flex flex-col justify-between gap-3 rounded-2xl border p-3.5 transition-colors",
                isNext
                  ? "border-[#d8b8a2] bg-[#f4e9e1]"
                  : step.done
                    ? "border-[#ece7e1] bg-[#faf9f6]"
                    : "border-[#ece7e1] bg-card",
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    step.done
                      ? "bg-[#e7f3ee] text-[#2a6f52]"
                      : isNext
                        ? "bg-[#b85d3b] text-white"
                        : "bg-[#efece6] text-muted-foreground",
                  )}
                >
                  {step.done ? <Check aria-hidden className="size-4" /> : step.number}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-semibold text-foreground">{step.title}</p>
                    {isNext && (
                      <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#b85d3b]">
                        {t.nextBadge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#6e625b]">{step.description}</p>
                </div>
              </div>

              {isNext ? (
                <Link
                  to={step.actionTo}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{step.actionLabel}</span>
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              ) : (
                <Link
                  to={step.done ? step.doneTo : step.actionTo}
                  className="inline-flex items-center gap-1 self-start text-xs font-semibold text-[#6e625b] transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{step.done ? "Abrir" : step.actionLabel}</span>
                  <ArrowRight aria-hidden className="size-3" />
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

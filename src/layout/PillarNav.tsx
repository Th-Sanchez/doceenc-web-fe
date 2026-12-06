import { ArrowRight, Lightbulb } from "lucide-react";
import { NavLink } from "react-router";
import { messages } from "@/i18n/messages";
import { cn } from "@/lib/utils";

type KitchenStep = "ingredients" | "recipes" | "products";

const KITCHEN_STEPS: Array<{ key: KitchenStep; step: string; to: string; label: string }> = [
  { key: "ingredients", step: "1", to: "/ingredients", label: messages.nav.ingredients },
  { key: "recipes", step: "2", to: "/recipes", label: messages.nav.recipes },
  { key: "products", step: "3", to: "/products", label: messages.nav.productsShort },
];

const KITCHEN_TIPS: Record<KitchenStep, string> = {
  ingredients: messages.nav.kitchenChain.tipIngredients,
  recipes: messages.nav.kitchenChain.tipRecipes,
  products: messages.nav.kitchenChain.tipProducts,
};

/** Connected 3-step visual chain (1 Insumos -> 2 Receitas -> 3 Produtos) teaching how costs flow. */
export function KitchenChainNav({
  active,
  counts,
}: {
  active: KitchenStep;
  counts?: Partial<Record<KitchenStep, number>>;
}) {
  return (
    <div className="flex flex-col gap-3">
      <nav aria-label={messages.nav.kitchenChain.label} className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {KITCHEN_STEPS.map((item, index) => {
          const isCurrent = item.key === active;
          const count = counts?.[item.key];
          return (
            <div key={item.key} className="flex shrink-0 items-center gap-1.5">
              <NavLink
                to={item.to}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:py-2 sm:text-sm",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:bg-muted/70",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-[11px] font-bold",
                    isCurrent ? "bg-[#b85d3b] text-white" : "bg-[#f4e9e1] text-[#b85d3b]",
                  )}
                >
                  {item.step}
                </span>
                <span>{item.label}</span>
                {count !== undefined && (
                  <span className={cn("text-xs", isCurrent ? "text-white/75" : "text-muted-foreground")}>
                    ({count})
                  </span>
                )}
              </NavLink>
              {index < KITCHEN_STEPS.length - 1 && (
                <ArrowRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground/70" />
              )}
            </div>
          );
        })}
      </nav>

      <p className="flex items-start gap-2.5 rounded-2xl bg-[#f4e9e1] px-3.5 py-2.5 text-xs leading-relaxed text-[#5c3d2e] sm:items-center sm:text-sm">
        <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-[#b85d3b] sm:mt-0" />
        <span>{KITCHEN_TIPS[active]}</span>
      </p>
    </div>
  );
}

const ORDERS_TABS = [
  { to: "/orders", label: messages.nav.orders },
  { to: "/production", label: messages.nav.production },
  { to: "/customers", label: messages.nav.customers },
] as const;

/** Segmented pillar tabs uniting Orders, Production planning, and Customers. */
export function OrdersPillarNav() {
  return (
    <nav
      aria-label={messages.nav.orders}
      className="grid grid-cols-3 gap-1 rounded-2xl bg-[#efece6] p-1 sm:inline-grid sm:w-auto sm:min-w-[360px]"
    >
      {ORDERS_TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.to === "/orders"}
          className={({ isActive }) =>
            cn(
              "rounded-xl px-3 py-2 text-center text-xs font-semibold transition-all sm:px-5 sm:text-sm",
              isActive ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

const FINANCE_TABS = [
  { to: "/reports", label: messages.nav.reportsShort },
  { to: "/settings", label: messages.nav.settings },
] as const;

/** Segmented pillar tabs uniting Financial Reports and Studio Settings. */
export function FinancePillarNav() {
  return (
    <nav
      aria-label={messages.nav.finance}
      className="grid grid-cols-2 gap-1 rounded-2xl bg-[#efece6] p-1 sm:inline-grid sm:w-auto sm:min-w-[280px]"
    >
      {FINANCE_TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            cn(
              "rounded-xl px-4 py-2 text-center text-xs font-semibold transition-all sm:px-6 sm:text-sm",
              isActive ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

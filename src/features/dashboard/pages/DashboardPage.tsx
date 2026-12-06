import { ArrowRight, ChefHat, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { messageForError, messages } from "@/i18n/messages";
import { DashboardCards } from "../components/DashboardCards";
import { GuidedJourneyCard } from "../components/GuidedJourneyCard";
import { isDashboardEmpty } from "../model";
import { useDashboard } from "../queries";

const t = messages.dashboard;

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isPending, error, refetch } = useDashboard();
  const hasOrders = data ? !isDashboardEmpty(data) : false;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.subtitle}</p>
        </div>
        <Button className="hidden rounded-xl lg:inline-flex" onClick={() => navigate("/orders/new")}>
          <Plus aria-hidden className="size-4" />{t.new}
        </Button>
      </header>

      {data && <GuidedJourneyCard hasOrders={hasOrders} />}

      {isPending ? (
        <div role="status" aria-label={messages.loading} className="h-64 animate-pulse rounded-2xl bg-card" />
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-[#ece7e1] bg-card p-6 text-center">
          <p className="text-sm text-destructive">{messageForError(error) || t.loadError}</p>
          <Button variant="outline" className="mt-3" onClick={() => void refetch()}>{t.retry}</Button>
        </div>
      ) : isDashboardEmpty(data) ? (
        <div className="rounded-2xl border border-dashed border-[#d8cfc6] bg-card p-8 text-center">
          <h2 className="font-display text-lg font-semibold">{t.empty.title}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{t.empty.description}</p>
          <Button className="mt-4 rounded-xl" onClick={() => navigate("/orders/new")}>
            <Plus aria-hidden className="size-4" />{t.new}
          </Button>
        </div>
      ) : (
        <>
          <Link
            to="/production"
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6d6ca] bg-[#f4e9e1] px-4 py-3 text-sm transition-colors hover:bg-[#efe0d5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#b85d3b]">
                <ChefHat aria-hidden className="size-4" />
              </span>
              <span>
                <span className="block font-semibold text-foreground">{t.productionShortcut}</span>
                <span className="block text-xs text-[#6e625b]">{t.productionShortcutHint}</span>
              </span>
            </span>
            <ArrowRight aria-hidden className="size-4 shrink-0 text-[#b85d3b]" />
          </Link>
          <DashboardCards data={data} />
        </>
      )}
    </div>
  );
}
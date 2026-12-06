import { BarChart3, Download, Percent, Store, TrendingUp, Users, Wallet } from "lucide-react";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import type { FinancialReport } from "@/api/types";
import { Chip } from "@/components/Chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { messageForError, messages } from "@/i18n/messages";
import { FinancePillarNav } from "@/layout/PillarNav";
import { formatMoney, formatPercent } from "@/lib/format";
import { toast } from "@/lib/toast";
import { downloadReportCsv, formatYearMonth, reportRangeForPreset, type ReportPreset } from "../export";
import { useFinancialReport } from "../queries";

const t = messages.reports;
const PRESETS: ReportPreset[] = ["thisMonth", "lastMonth", "last3Months", "last6Months", "thisYear"];

function SummaryCards({ report }: { report: FinancialReport }) {
  const { summary } = report;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.revenue}</span>
          <TrendingUp aria-hidden className="size-4 text-primary" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-foreground">{formatMoney(summary.revenue)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t.summary.ordersAndUnits(summary.deliveredOrdersCount, summary.totalUnitsSold)}
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.grossProfit}</span>
          <Percent aria-hidden className="size-4 text-[#2a6f52]" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-[#2a6f52]">{formatMoney(summary.grossProfit)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t.summary.marginAndCost(formatPercent(summary.marginPercent), formatMoney(summary.estimatedCost))}
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.cashReceived}</span>
          <Wallet aria-hidden className="size-4 text-primary" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-primary">{formatMoney(summary.cashReceived)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t.summary.averageTicket(formatMoney(summary.averageTicket))}</p>
      </div>

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>{t.summary.adjustments}</span>
          <BarChart3 aria-hidden className="size-4 text-muted-foreground" />
        </div>
        <p className="mt-2 font-display text-2xl font-bold text-foreground">
          {formatMoney(summary.deliveryFees - summary.discounts)}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t.summary.adjustmentsDetail(formatMoney(summary.deliveryFees), formatMoney(summary.discounts))}
        </p>
      </div>
    </div>
  );
}

function MonthlySection({ report }: { report: FinancialReport }) {
  const maxValue = Math.max(1, ...report.monthly.map((m) => Math.max(m.revenue, m.cashReceived)));

  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div>
        <h2 className="font-display text-lg font-semibold">{t.monthly.title}</h2>
        <p className="text-xs text-muted-foreground">{t.monthly.subtitle}</p>
      </div>

      {report.monthly.length > 1 && (
        <div className="flex items-end gap-2 overflow-x-auto pb-2 pt-3">
          {report.monthly.map((point) => {
            const revHeight = Math.max(4, Math.round((point.revenue / maxValue) * 112));
            const profitHeight = Math.max(0, Math.round((Math.max(0, point.grossProfit) / maxValue) * 112));
            return (
              <div key={point.month} className="flex min-w-[54px] flex-1 flex-col items-center gap-1.5">
                <div className="flex h-28 w-full items-end justify-center gap-1">
                  <div
                    title={`${t.monthly.revenue}: ${formatMoney(point.revenue)}`}
                    style={{ height: `${revHeight}px` }}
                    className="w-4 rounded-t-md bg-[#b85d3b] transition-all sm:w-5"
                  />
                  <div
                    title={`${t.monthly.profit}: ${formatMoney(point.grossProfit)}`}
                    style={{ height: `${profitHeight}px` }}
                    className="w-4 rounded-t-md bg-primary transition-all sm:w-5"
                  />
                </div>
                <span className="text-[11px] font-medium text-muted-foreground">{formatYearMonth(point.month)}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase tracking-wide text-muted-foreground">
              <th className="py-2 pr-3 font-semibold">{t.monthly.month}</th>
              <th className="px-3 py-2 text-right font-semibold">{t.monthly.orders}</th>
              <th className="px-3 py-2 text-right font-semibold">{t.monthly.revenue}</th>
              <th className="px-3 py-2 text-right font-semibold">{t.monthly.cost}</th>
              <th className="px-3 py-2 text-right font-semibold">{t.monthly.profit}</th>
              <th className="py-2 pl-3 text-right font-semibold">{t.monthly.cash}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {report.monthly.map((point) => (
              <tr key={point.month}>
                <td className="py-2.5 pr-3 font-medium">{formatYearMonth(point.month)}</td>
                <td className="px-3 py-2.5 text-right text-muted-foreground">{point.ordersCount}</td>
                <td className="px-3 py-2.5 text-right font-medium">{formatMoney(point.revenue)}</td>
                <td className="px-3 py-2.5 text-right text-muted-foreground">{formatMoney(point.estimatedCost)}</td>
                <td className="px-3 py-2.5 text-right font-semibold text-[#2a6f52]">{formatMoney(point.grossProfit)}</td>
                <td className="py-2.5 pl-3 text-right font-medium text-primary">{formatMoney(point.cashReceived)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultMonth = useMemo(() => reportRangeForPreset("thisMonth"), []);
  const from = searchParams.get("from") ?? defaultMonth.from;
  const to = searchParams.get("to") ?? defaultMonth.to;
  const isInvalidRange = Boolean(from && to && from > to);

  const query = useFinancialReport({ from, to }, !isInvalidRange);

  const updateRange = (nextFrom: string, nextTo: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("from", nextFrom);
    next.set("to", nextTo);
    setSearchParams(next, { replace: true });
  };

  const activePreset = useMemo(() => {
    for (const preset of PRESETS) {
      const range = reportRangeForPreset(preset);
      if (range.from === from && range.to === to) return preset;
    }
    return null;
  }, [from, to]);

  const handleExport = () => {
    if (!query.data) return;
    downloadReportCsv(query.data);
    toast.success(messages.toast.reportExported);
  };

  const hasActivity =
    query.data !== undefined &&
    (query.data.summary.deliveredOrdersCount > 0 || query.data.summary.cashReceived !== 0 || query.data.paymentMethods.some((p) => p.paymentsCount > 0 || p.refundedAmount > 0));

  return (
    <div className="flex flex-col gap-5">
      <FinancePillarNav />

      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.subtitle}</p>
        </div>
        <Button variant="outline" disabled={!query.data || isInvalidRange} onClick={handleExport} className="self-start sm:self-auto">
          <Download aria-hidden className="size-4" />
          {t.exportCsv}
        </Button>
      </header>

      <section className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Chip
              key={preset}
              selected={activePreset === preset}
              onClick={() => {
                const range = reportRangeForPreset(preset);
                updateRange(range.from, range.to);
              }}
            >
              {t.presets[preset]}
            </Chip>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 sm:max-w-md">
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            {t.filters.from}
            <Input
              type="date"
              aria-label={t.filters.from}
              value={from}
              onChange={(event) => updateRange(event.currentTarget.value, to)}
              className="rounded-xl bg-[#efece6]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            {t.filters.to}
            <Input
              type="date"
              aria-label={t.filters.to}
              value={to}
              onChange={(event) => updateRange(from, event.currentTarget.value)}
              className="rounded-xl bg-[#efece6]"
            />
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
      ) : query.data && !hasActivity ? (
        <div className="rounded-2xl border border-dashed bg-card p-8 text-center">
          <BarChart3 aria-hidden className="mx-auto size-10 text-muted-foreground/60" />
          <h2 className="mt-3 font-display text-lg font-semibold">{t.empty.title}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{t.empty.description}</p>
        </div>
      ) : query.data ? (
        <>
          <SummaryCards report={query.data} />
          <MonthlySection report={query.data} />

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Store aria-hidden className="size-5 text-primary" />
                  {t.channels.title}
                </h2>
                <p className="text-xs text-muted-foreground">{t.channels.subtitle}</p>
              </div>
              <div className="flex flex-col gap-3">
                {query.data.channels.map((entry) => (
                  <div key={entry.channel} className="flex flex-col gap-1.5 rounded-xl bg-[#faf9f6] p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{messages.orders.detail.customerType[entry.channel]}</span>
                      <span className="font-bold">{formatMoney(entry.revenue)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#ece7e1]">
                      <div
                        className="h-full rounded-full bg-[#b85d3b] transition-all"
                        style={{ width: `${Math.min(100, Math.max(0, entry.revenueSharePercent))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {t.channels.ordersCount(entry.ordersCount)} · {formatPercent(entry.revenueSharePercent)}
                      </span>
                      <span className="font-medium text-[#2a6f52]">{t.channels.profit(formatMoney(entry.grossProfit))}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Wallet aria-hidden className="size-5 text-primary" />
                  {t.payments.title}
                </h2>
                <p className="text-xs text-muted-foreground">{t.payments.subtitle}</p>
              </div>
              <div className="divide-y">
                {query.data.paymentMethods.map((pm) => (
                  <div key={pm.method} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
                    <div>
                      <p className="text-sm font-semibold">{messages.orders.paymentMethod[pm.method]}</p>
                      <p className="text-xs text-muted-foreground">
                        {t.payments.paymentsCount(pm.paymentsCount)}
                        {pm.refundedAmount > 0 ? ` · ${t.payments.refunded}: ${formatMoney(pm.refundedAmount)}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">{formatMoney(pm.netAmount)}</p>
                      {pm.refundedAmount > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {t.payments.received}: {formatMoney(pm.receivedAmount)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <TrendingUp aria-hidden className="size-5 text-primary" />
                  {t.topProducts.title}
                </h2>
                <p className="text-xs text-muted-foreground">{t.topProducts.subtitle}</p>
              </div>
              {query.data.topProducts.length === 0 ? (
                <p className="py-3 text-sm text-muted-foreground">{t.topProducts.empty}</p>
              ) : (
                <ul className="divide-y">
                  {query.data.topProducts.map((product) => (
                    <li key={product.productId} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/products/${product.productId}/edit`}
                          className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {product.productName}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {t.topProducts.soldAndOrders(product.quantitySold, product.ordersCount)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold">{formatMoney(product.revenue)}</p>
                        <p className="text-xs font-medium text-[#2a6f52]">
                          {formatMoney(product.grossProfit)} · {t.topProducts.margin(formatPercent(product.marginPercent))}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Users aria-hidden className="size-5 text-primary" />
                  {t.topCustomers.title}
                </h2>
                <p className="text-xs text-muted-foreground">{t.topCustomers.subtitle}</p>
              </div>
              {query.data.topCustomers.length === 0 ? (
                <p className="py-3 text-sm text-muted-foreground">{t.topCustomers.empty}</p>
              ) : (
                <ul className="divide-y">
                  {query.data.topCustomers.map((customer) => (
                    <li key={customer.customerId} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/customers/${customer.customerId}/edit`}
                          className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {customer.customerName}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {customer.storeName ? `${customer.storeName} · ` : ""}
                          {t.topCustomers.ordersAndTicket(customer.ordersCount, formatMoney(customer.averageTicket))}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold">{formatMoney(customer.revenue)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}

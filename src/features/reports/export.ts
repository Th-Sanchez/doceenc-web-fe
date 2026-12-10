import type { FinancialReport } from "@/api/types";
import { messages } from "@/i18n/messages";
import { toIsoDate } from "@/lib/format";

export type ReportPreset = "thisMonth" | "lastMonth" | "last3Months" | "last6Months" | "thisYear";

export interface ReportRange {
  from: string;
  to: string;
}

export function reportRangeForPreset(preset: ReportPreset, now: Date = new Date()): ReportRange {
  const year = now.getFullYear();
  const month = now.getMonth();

  if (preset === "thisMonth") {
    return {
      from: toIsoDate(new Date(year, month, 1)),
      to: toIsoDate(new Date(year, month + 1, 0)),
    };
  }
  if (preset === "lastMonth") {
    return {
      from: toIsoDate(new Date(year, month - 1, 1)),
      to: toIsoDate(new Date(year, month, 0)),
    };
  }
  if (preset === "last3Months") {
    return {
      from: toIsoDate(new Date(year, month - 2, 1)),
      to: toIsoDate(new Date(year, month + 1, 0)),
    };
  }
  if (preset === "last6Months") {
    return {
      from: toIsoDate(new Date(year, month - 5, 1)),
      to: toIsoDate(new Date(year, month + 1, 0)),
    };
  }
  // thisYear
  return {
    from: toIsoDate(new Date(year, 0, 1)),
    to: toIsoDate(new Date(year, 11, 31)),
  };
}

/** Formats "2026-12" into "Dez/26". */
export function formatYearMonth(ym: string): string {
  const [year, monthStr] = ym.split("-");
  const monthIndex = Number(monthStr) - 1;
  const label = messages.months[monthIndex] ?? monthStr;
  return `${label}/${(year ?? "").slice(-2)}`;
}

type CsvValue = string | number | { numeric: string };

function csvCell(value: CsvValue): string {
  if (typeof value === "object") {
    return `"${value.numeric.replace(/"/g, '""')}"`;
  }
  const raw = String(value);
  // Neutralize spreadsheet formula prefixes (=, +, -, @) even when preceded by whitespace/control chars
  const safe = typeof value === "string" && /^[\t\r\n ]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function csvNumber(value: number): CsvValue {
  return { numeric: value.toFixed(2).replace(".", ",") };
}

function row(cells: CsvValue[]): string {
  return cells.map(csvCell).join(";");
}

/** Generates a UTF-8 BOM semicolon-separated CSV ready to open directly in Excel (pt-BR). */
export function buildReportCsv(report: FinancialReport): string {
  const lines: string[] = [];

  lines.push(row(["Relatório Financeiro — Doce Encanto", `${report.from} a ${report.to}`]));
  lines.push("");

  lines.push(row(["RESUMO DO PERÍODO", "VALOR"]));
  lines.push(row(["Pedidos entregues", report.summary.deliveredOrdersCount]));
  lines.push(row(["Unidades vendidas", report.summary.totalUnitsSold]));
  lines.push(row(["Faturamento (R$)", csvNumber(report.summary.revenue)]));
  lines.push(row(["Custo estimado (R$)", csvNumber(report.summary.estimatedCost)]));
  lines.push(row(["Lucro bruto (R$)", csvNumber(report.summary.grossProfit)]));
  lines.push(row(["Margem (%)", csvNumber(report.summary.marginPercent)]));
  lines.push(row(["Ticket médio (R$)", csvNumber(report.summary.averageTicket)]));
  lines.push(row(["Taxas de entrega (R$)", csvNumber(report.summary.deliveryFees)]));
  lines.push(row(["Descontos (R$)", csvNumber(report.summary.discounts)]));
  lines.push(row(["Caixa recebido líquido (R$)", csvNumber(report.summary.cashReceived)]));
  lines.push("");

  lines.push(row(["EVOLUÇÃO MENSAL", "Pedidos", "Faturamento (R$)", "Custo (R$)", "Lucro bruto (R$)", "Caixa (R$)"]));
  for (const point of report.monthly) {
    lines.push(
      row([
        point.month,
        point.ordersCount,
        csvNumber(point.revenue),
        csvNumber(point.estimatedCost),
        csvNumber(point.grossProfit),
        csvNumber(point.cashReceived),
      ]),
    );
  }
  lines.push("");

  lines.push(row(["CANAIS DE VENDA", "Pedidos", "Faturamento (R$)", "Lucro bruto (R$)", "Participação (%)"]));
  for (const ch of report.channels) {
    lines.push(
      row([
        messages.orders.detail.customerType[ch.channel],
        ch.ordersCount,
        csvNumber(ch.revenue),
        csvNumber(ch.grossProfit),
        csvNumber(ch.revenueSharePercent),
      ]),
    );
  }
  lines.push("");

  lines.push(row(["FORMAS DE PAGAMENTO", "Recebimentos", "Recebido (R$)", "Devolvido (R$)", "Líquido (R$)"]));
  for (const pm of report.paymentMethods) {
    lines.push(
      row([
        messages.orders.paymentMethod[pm.method],
        pm.paymentsCount,
        csvNumber(pm.receivedAmount),
        csvNumber(pm.refundedAmount),
        csvNumber(pm.netAmount),
      ]),
    );
  }
  lines.push("");

  lines.push(row(["PRODUTOS", "Quantidade", "Pedidos", "Faturamento (R$)", "Custo (R$)", "Lucro (R$)", "Margem (%)"]));
  for (const product of report.topProducts) {
    lines.push(
      row([
        product.productName,
        product.quantitySold,
        product.ordersCount,
        csvNumber(product.revenue),
        csvNumber(product.estimatedCost),
        csvNumber(product.grossProfit),
        csvNumber(product.marginPercent),
      ]),
    );
  }
  lines.push("");

  lines.push(row(["CLIENTES", "Loja", "Pedidos", "Faturamento (R$)", "Ticket médio (R$)"]));
  for (const customer of report.topCustomers) {
    lines.push(
      row([
        customer.customerName,
        customer.storeName ?? "",
        customer.ordersCount,
        csvNumber(customer.revenue),
        csvNumber(customer.averageTicket),
      ]),
    );
  }

  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadReportCsv(report: FinancialReport): void {
  const csv = buildReportCsv(report);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `relatorio-doce-encanto-${report.from}-a-${report.to}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

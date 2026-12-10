import { describe, expect, it } from "vitest";
import type { FinancialReport } from "@/api/types";
import { buildReportCsv, formatYearMonth, reportRangeForPreset } from "./export";

const sampleReport: FinancialReport = {
  from: "2026-11-01",
  to: "2026-12-31",
  summary: {
    deliveredOrdersCount: 2,
    totalUnitsSold: 30,
    revenue: 305,
    estimatedCost: 140,
    grossProfit: 165,
    marginPercent: 54.1,
    averageTicket: 152.5,
    deliveryFees: 10,
    discounts: 5,
    cashReceived: 290,
  },
  monthly: [
    { month: "2026-11", ordersCount: 0, revenue: 0, estimatedCost: 0, grossProfit: 0, cashReceived: 0 },
    { month: "2026-12", ordersCount: 2, revenue: 305, estimatedCost: 140, grossProfit: 165, cashReceived: 290 },
  ],
  channels: [
    { channel: "RETAIL", ordersCount: 1, revenue: 105, grossProfit: 65, revenueSharePercent: 34.43 },
    { channel: "WHOLESALE", ordersCount: 1, revenue: 200, grossProfit: 100, revenueSharePercent: 65.57 },
  ],
  paymentMethods: [
    { method: "PIX", paymentsCount: 1, receivedAmount: 105, refundedAmount: 15, netAmount: 90 },
    { method: "CASH", paymentsCount: 0, receivedAmount: 0, refundedAmount: 0, netAmount: 0 },
    { method: "CARD", paymentsCount: 1, receivedAmount: 200, refundedAmount: 0, netAmount: 200 },
  ],
  topProducts: [
    {
      productId: "p-1",
      productName: "=HYPERLINK(Brigadeiro)",
      quantitySold: 20,
      ordersCount: 1,
      revenue: 200,
      estimatedCost: 100,
      grossProfit: 100,
      marginPercent: 50,
    },
  ],
  topCustomers: [
    { customerId: "c-1", customerName: "Ana Paula", storeName: null, ordersCount: 2, revenue: 305, averageTicket: 152.5 },
  ],
};

describe("report export helpers", () => {
  it("computes preset date ranges cleanly", () => {
    const ref = new Date(2026, 11, 10); // Dec 10, 2026
    expect(reportRangeForPreset("thisMonth", ref)).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(reportRangeForPreset("lastMonth", ref)).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(reportRangeForPreset("last3Months", ref)).toEqual({ from: "2026-10-01", to: "2026-12-31" });
    expect(reportRangeForPreset("thisYear", ref)).toEqual({ from: "2026-01-01", to: "2026-12-31" });
  });

  it("formats year-month labels and builds Excel-safe CSV with BOM", () => {
    expect(formatYearMonth("2026-12")).toBe("Dez/26");
    const csv = buildReportCsv(sampleReport);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"Faturamento (R$)";"305,00"');
    expect(csv).toContain('"CANAIS DE VENDA";"Pedidos";"Faturamento (R$)";"Lucro bruto (R$)";"Participação (%)"');
    expect(csv).toContain('"Varejo";"1";"105,00";"65,00";"34,43"');
    expect(csv).toContain('"Lojista";"1";"200,00";"100,00";"65,57"');
    expect(csv).toContain('"Pix";"1";"105,00";"15,00";"90,00"');
    // Formula prefix neutralized with leading apostrophe
    expect(csv).toContain("\"'=HYPERLINK(Brigadeiro)\"");
  });

  it("preserves negative numeric values without apostrophes and neutralizes whitespace-prefixed formulas", () => {
    const negativeReport: FinancialReport = {
      ...sampleReport,
      summary: {
        ...sampleReport.summary,
        grossProfit: -15.5,
        marginPercent: -12.34,
        cashReceived: -40,
      },
      topProducts: [
        {
          ...sampleReport.topProducts[0]!,
          productName: "\t=CMD('calc')",
          grossProfit: -5.25,
          marginPercent: -2.5,
        },
        {
          ...sampleReport.topProducts[0]!,
          productId: "p-2",
          productName: " +SUM(A1)",
        },
      ],
    };

    const csv = buildReportCsv(negativeReport);
    expect(csv).toContain('"Lucro bruto (R$)";"-15,50"');
    expect(csv).toContain('"Margem (%)";"-12,34"');
    expect(csv).toContain('"Caixa recebido líquido (R$)";"-40,00"');
    expect(csv).toContain("\"\t=CMD('calc')\"".replace('"\t', "\"'\t"));
    expect(csv).toContain("\"' +SUM(A1)\"");
  });
});

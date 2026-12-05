import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import type { FinancialReport } from "@/api/types";
import { messages } from "@/i18n/messages";
import { API, mockSession, problem, USER_EMAIL } from "@/test/api";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";

const t = messages.reports;

function reportFixture(overrides: Partial<FinancialReport> = {}): FinancialReport {
  return {
    from: "2026-12-01",
    to: "2026-12-31",
    summary: {
      deliveredOrdersCount: 4,
      totalUnitsSold: 42,
      revenue: 520,
      estimatedCost: 210,
      grossProfit: 310,
      marginPercent: 59.62,
      averageTicket: 130,
      deliveryFees: 20,
      discounts: 10,
      cashReceived: 480,
    },
    monthly: [
      { month: "2026-12", ordersCount: 4, revenue: 520, estimatedCost: 210, grossProfit: 310, cashReceived: 480 },
    ],
    channels: [
      { channel: "RETAIL", ordersCount: 3, revenue: 320, grossProfit: 190, revenueSharePercent: 61.54 },
      { channel: "WHOLESALE", ordersCount: 1, revenue: 200, grossProfit: 120, revenueSharePercent: 38.46 },
    ],
    paymentMethods: [
      { method: "PIX", paymentsCount: 3, receivedAmount: 380, refundedAmount: 0, netAmount: 380 },
      { method: "CASH", paymentsCount: 1, receivedAmount: 100, refundedAmount: 0, netAmount: 100 },
      { method: "CARD", paymentsCount: 0, receivedAmount: 0, refundedAmount: 0, netAmount: 0 },
    ],
    topProducts: [
      {
        productId: "prod-1",
        productName: "Brigadeiro Gourmet",
        quantitySold: 30,
        ordersCount: 3,
        revenue: 360,
        estimatedCost: 140,
        grossProfit: 220,
        marginPercent: 61.11,
      },
    ],
    topCustomers: [
      {
        customerId: "cust-1",
        customerName: "Ana Paula",
        storeName: null,
        ordersCount: 3,
        revenue: 320,
        averageTicket: 106.67,
      },
    ],
    ...overrides,
  };
}

describe("reports page", () => {
  it("renders summary KPIs, channels, payments, and product/customer rankings", async () => {
    mockSession(USER_EMAIL);
    server.use(http.get(`${API}/api/v1/reports`, () => HttpResponse.json(reportFixture())));
    renderApp("/reports");

    expect(await screen.findByRole("heading", { name: t.title })).toBeInTheDocument();
    expect(await screen.findByText("Brigadeiro Gourmet")).toBeInTheDocument();
    expect(screen.getByText("Ana Paula")).toBeInTheDocument();
    expect(screen.getByText(t.channels.title)).toBeInTheDocument();
    expect(screen.getByText(t.payments.title)).toBeInTheDocument();
  });

  it("refetches on preset change and exports CSV", async () => {
    mockSession(USER_EMAIL);
    const seenRanges: Array<{ from: string | null; to: string | null }> = [];
    server.use(
      http.get(`${API}/api/v1/reports`, ({ request }) => {
        const url = new URL(request.url);
        seenRanges.push({ from: url.searchParams.get("from"), to: url.searchParams.get("to") });
        return HttpResponse.json(reportFixture());
      }),
    );

    const createObjectURL = vi.fn(() => "blob:report");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL, revokeObjectURL }));

    const user = userEvent.setup();
    renderApp("/reports");

    await screen.findByText("Brigadeiro Gourmet");
    await user.click(screen.getByRole("button", { name: t.presets.thisYear }));
    await waitFor(() => expect(seenRanges.length).toBeGreaterThanOrEqual(2));

    await user.click(screen.getByRole("button", { name: t.exportCsv }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
  });

  it("handles error retry and empty state", async () => {
    mockSession(USER_EMAIL);
    server.use(http.get(`${API}/api/v1/reports`, () => problem(500, "INTERNAL_ERROR")));
    const user = userEvent.setup();
    renderApp("/reports");

    expect(await screen.findByRole("alert")).toHaveTextContent("Algo deu errado do nosso lado.");

    server.use(
      http.get(`${API}/api/v1/reports`, () =>
        HttpResponse.json(
          reportFixture({
            summary: {
              deliveredOrdersCount: 0,
              totalUnitsSold: 0,
              revenue: 0,
              estimatedCost: 0,
              grossProfit: 0,
              marginPercent: 0,
              averageTicket: 0,
              deliveryFees: 0,
              discounts: 0,
              cashReceived: 0,
            },
            paymentMethods: [
              { method: "PIX", paymentsCount: 0, receivedAmount: 0, refundedAmount: 0, netAmount: 0 },
              { method: "CASH", paymentsCount: 0, receivedAmount: 0, refundedAmount: 0, netAmount: 0 },
              { method: "CARD", paymentsCount: 0, receivedAmount: 0, refundedAmount: 0, netAmount: 0 },
            ],
            topProducts: [],
            topCustomers: [],
          }),
        ),
      ),
    );

    await user.click(screen.getByRole("button", { name: t.retry }));
    expect(await screen.findByText(t.empty.title)).toBeInTheDocument();
  });
});

import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { messages } from "@/i18n/messages";
import { API, mockSession, USER_EMAIL } from "@/test/api";
import { mockDashboard } from "@/test/dashboard";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";
import { mockViewport } from "@/test/viewport";

beforeEach(() => {
  mockDashboard();
});

describe("mobile 4-pillar navigation and guided quick-create sheet", () => {
  it("shows 4 pillars plus the elevated Quick Create (+) button and navigates across pillars", async () => {
    mockViewport(false);
    mockSession(USER_EMAIL);
    server.use(
      http.get(`${API}/api/v1/customers`, () => HttpResponse.json([])),
      http.get(`${API}/api/v1/ingredients`, () => HttpResponse.json([])),
      http.get(`${API}/api/v1/recipes`, () => HttpResponse.json([])),
      http.get(`${API}/api/v1/products`, () => HttpResponse.json([])),
      http.get(`${API}/api/v1/orders`, () =>
        HttpResponse.json({ items: [], page: 0, size: 20, totalElements: 0, totalPages: 0 }),
      ),
      http.get(`${API}/api/v1/reports`, () =>
        HttpResponse.json({
          from: "2026-12-01",
          to: "2026-12-31",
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
          monthly: [],
          channels: [],
          paymentMethods: [],
          topProducts: [],
          topCustomers: [],
        }),
      ),
      http.get(`${API}/api/v1/settings`, () =>
        HttpResponse.json({ targetMarginRetail: 50, targetMarginWholesale: 30, hourlyLaborRate: 25 }),
      ),
    );
    const user = userEvent.setup();
    renderApp("/");

    const navigation = await screen.findByRole("navigation", { name: messages.nav.main });
    const pillars = [
      messages.nav.home,
      messages.nav.ordersShort,
      messages.nav.kitchen,
      messages.nav.finance,
    ];
    for (const label of pillars) {
      expect(within(navigation).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(within(navigation).getByRole("button", { name: messages.nav.quickAdd })).toBeInTheDocument();

    // Navigate to Cozinha pillar (lands on Produtos & Preços) and verify the connected 1 -> 2 -> 3 chain
    await user.click(within(navigation).getByRole("link", { name: messages.nav.kitchen }));
    expect(await screen.findByRole("heading", { name: messages.products.title })).toBeInTheDocument();
    const chain = screen.getByRole("navigation", { name: messages.nav.kitchenChain.label });
    expect(within(chain).getByRole("link", { name: new RegExp(messages.nav.ingredients) })).toBeInTheDocument();
    expect(within(chain).getByRole("link", { name: new RegExp(messages.nav.recipes) })).toBeInTheDocument();
    expect(within(chain).getByRole("link", { name: new RegExp(messages.nav.productsShort) })).toBeInTheDocument();

    // Step through 1 -> 2 -> 3 to Insumos and Receitas
    await user.click(within(chain).getByRole("link", { name: new RegExp(messages.nav.ingredients) }));
    expect(await screen.findByRole("heading", { name: messages.ingredients.title })).toBeInTheDocument();
    const ingredientsChain = screen.getByRole("navigation", { name: messages.nav.kitchenChain.label });
    await user.click(within(ingredientsChain).getByRole("link", { name: new RegExp(messages.nav.recipes) }));
    expect(await screen.findByRole("heading", { name: messages.recipes.title })).toBeInTheDocument();

    // Navigate to Financeiro pillar and switch to Configurações via segmented pillar nav
    await user.click(within(navigation).getByRole("link", { name: messages.nav.finance }));
    expect(await screen.findByRole("heading", { name: messages.reports.title })).toBeInTheDocument();
    const financeNav = screen.getByRole("navigation", { name: messages.nav.finance });
    await user.click(within(financeNav).getByRole("link", { name: messages.nav.settings }));
    expect(await screen.findByRole("heading", { name: messages.settings.title })).toBeInTheDocument();

    // Open the central elevated "+" QuickCreateSheet and verify guided actions
    await user.click(within(navigation).getByRole("button", { name: messages.nav.quickAdd }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("link", { name: new RegExp(messages.nav.quickSheet.newOrder) })).toHaveAttribute(
      "href",
      "/orders/new",
    );
    expect(within(dialog).getByRole("link", { name: new RegExp(messages.nav.quickSheet.step1Title) })).toHaveAttribute(
      "href",
      "/ingredients/new",
    );
    expect(within(dialog).getByRole("link", { name: new RegExp(messages.nav.quickSheet.step2Title) })).toHaveAttribute(
      "href",
      "/recipes/new",
    );
    expect(within(dialog).getByRole("link", { name: new RegExp(messages.nav.quickSheet.step3Title) })).toHaveAttribute(
      "href",
      "/products/new",
    );
    expect(within(dialog).getByRole("link", { name: new RegExp(messages.nav.quickSheet.newCustomer) })).toHaveAttribute(
      "href",
      "/customers/new",
    );
  });
});

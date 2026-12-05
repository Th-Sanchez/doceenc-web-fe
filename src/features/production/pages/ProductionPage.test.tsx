import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import type { ProductionPlan } from "@/api/types";
import { messages } from "@/i18n/messages";
import { API, mockSession, problem, USER_EMAIL } from "@/test/api";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";

const t = messages.production;

function planFixture(overrides: Partial<ProductionPlan> = {}): ProductionPlan {
  return {
    from: "2026-12-02",
    to: "2026-12-06",
    includePending: false,
    summary: {
      ordersCount: 3,
      undatedOrdersCount: 1,
      totalUnits: 12,
      estimatedPrepMinutes: 90,
      estimatedUsageCost: 84.5,
      estimatedPurchaseCost: 112.0,
    },
    products: [
      {
        productId: "prod-1",
        productName: "Caixa 15 Brigadeiros",
        recipeId: "rec-1",
        recipeName: "Massa Brigadeiro Gourmet",
        totalQuantity: 12,
        ordersCount: 3,
        active: true,
      },
    ],
    recipes: [
      {
        recipeId: "rec-1",
        recipeName: "Massa Brigadeiro Gourmet",
        yieldQuantity: 30,
        yieldUnit: "UNIT",
        totalYieldNeeded: 75,
        exactBatches: 2.5,
        wholeBatches: 3,
        prepTimeMinutes: 36,
        estimatedPrepMinutes: 90,
        active: true,
      },
    ],
    ingredients: [
      {
        ingredientId: "ing-1",
        ingredientName: "Leite Condensado",
        brandSupplier: "Moça",
        categoryName: "Laticínios",
        baseUnit: "GRAM",
        quantityNeeded: 790,
        packageQuantity: 395,
        packagePrice: 8.5,
        packagesToBuy: 2,
        estimatedUsageCost: 17.0,
        estimatedPurchaseCost: 17.0,
        active: true,
      },
      {
        ingredientId: "ing-2",
        ingredientName: "Caixa 15 doces",
        brandSupplier: null,
        categoryName: "Embalagens",
        baseUnit: "UNIT",
        quantityNeeded: 12,
        packageQuantity: 10,
        packagePrice: 15.0,
        packagesToBuy: 2,
        estimatedUsageCost: 18.0,
        estimatedPurchaseCost: 30.0,
        active: true,
      },
    ],
    ...overrides,
  };
}

describe("production page", () => {
  it("shows summary cards, recipes batches, products, and undated notice", async () => {
    mockSession(USER_EMAIL);
    server.use(http.get(`${API}/api/v1/production`, () => HttpResponse.json(planFixture())));
    renderApp("/production");

    expect(await screen.findByRole("heading", { name: t.title })).toBeInTheDocument();
    expect(await screen.findByText("Massa Brigadeiro Gourmet")).toBeInTheDocument();
    expect(screen.getByText("3 fornadas inteiras")).toBeInTheDocument();
    expect(screen.getByText("2,5 fornada(s) exata(s)")).toBeInTheDocument();
    expect(screen.getByText("Caixa 15 Brigadeiros")).toBeInTheDocument();
    expect(screen.getByText("12×")).toBeInTheDocument();
    expect(screen.getByText(t.undatedNotice(1))).toBeInTheDocument();
  });

  it("refetches when toggling includePending and copies unchecked shopping list items", async () => {
    mockSession(USER_EMAIL);
    const seenParams: Array<{ from: string | null; to: string | null; includePending: string | null }> = [];
    server.use(
      http.get(`${API}/api/v1/production`, ({ request }) => {
        const url = new URL(request.url);
        seenParams.push({
          from: url.searchParams.get("from"),
          to: url.searchParams.get("to"),
          includePending: url.searchParams.get("includePending"),
        });
        return HttpResponse.json(planFixture({ includePending: url.searchParams.get("includePending") === "true" }));
      }),
    );

    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    renderApp("/production");

    await screen.findByText("Massa Brigadeiro Gourmet");
    await user.click(screen.getByRole("switch", { name: t.filters.includePending }));
    await waitFor(() => expect(seenParams.some((p) => p.includePending === "true")).toBe(true));

    await user.click(screen.getByRole("tab", { name: t.tabs.shopping(2) }));
    expect(await screen.findByText("Leite Condensado")).toBeInTheDocument();
    expect(screen.getByText("Caixa 15 doces")).toBeInTheDocument();

    // Check off Leite Condensado so only Caixa 15 doces is copied
    await user.click(screen.getByRole("checkbox", { name: "Leite Condensado" }));
    await user.click(screen.getByRole("button", { name: t.shopping.copy }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = writeText.mock.calls[0]?.[0] as string;
    expect(copied).toContain("Caixa 15 doces");
    expect(copied).not.toContain("Leite Condensado");
  });

  it("shows empty state and error retry cleanly", async () => {
    mockSession(USER_EMAIL);
    server.use(http.get(`${API}/api/v1/production`, () => problem(500, "INTERNAL_ERROR")));
    const user = userEvent.setup();
    renderApp("/production");

    expect(await screen.findByRole("alert")).toHaveTextContent("Algo deu errado do nosso lado.");

    server.use(
      http.get(`${API}/api/v1/production`, () =>
        HttpResponse.json(
          planFixture({
            summary: {
              ordersCount: 0,
              undatedOrdersCount: 0,
              totalUnits: 0,
              estimatedPrepMinutes: 0,
              estimatedUsageCost: 0,
              estimatedPurchaseCost: 0,
            },
            products: [],
            recipes: [],
            ingredients: [],
          }),
        ),
      ),
    );

    await user.click(screen.getByRole("button", { name: t.retry }));
    expect(await screen.findByText(t.empty.title)).toBeInTheDocument();
  });
});

import { http, HttpResponse } from "msw";
import type {
  ChannelPricing,
  Product,
  ProductSimulation,
  ProductSummary,
  SimulateProductInput,
} from "@/api/types";
import { API } from "./api";
import { server } from "./server";

export function channelFixture(overrides: Partial<ChannelPricing> = {}): ChannelPricing {
  return {
    targetMarginPercent: 50,
    status: "ON_TARGET",
    price: 15,
    grossProfit: 7.5,
    marginPercent: 50,
    suggestedPrice: 15,
    ...overrides,
  };
}

/** A channel with no price yet: only the target, the status and the suggestion are filled. */
export function noPriceFixture(overrides: Partial<ChannelPricing> = {}): ChannelPricing {
  return channelFixture({
    targetMarginPercent: 35,
    status: "NO_PRICE",
    price: null,
    grossProfit: null,
    marginPercent: null,
    suggestedPrice: 11.54,
    ...overrides,
  });
}

const recipeRef = {
  id: "rec-1",
  name: "Bolo de pote",
  active: true,
  yieldQuantity: 10,
  yieldUnit: "UNIT" as const,
  prepTimeMinutes: null as number | null,
  costPerYieldUnit: 6.8,
};

export function productCostFixture(overrides: Partial<ProductSummary["cost"]> = {}): ProductSummary["cost"] {
  return {
    recipeCost: 6.8,
    extrasCost: 0.7,
    laborCost: 0,
    batchLaborCost: 0,
    hourlyLaborRate: 0,
    batchYieldUnits: 10,
    totalCost: 7.5,
    ...overrides,
  };
}

export function productSummaryFixture(overrides: Partial<ProductSummary> = {}): ProductSummary {
  return {
    id: "prod-1",
    name: "Bolo de pote Ninho",
    active: true,
    recipe: recipeRef,
    recipeQuantity: 1,
    recipeQuantityMode: "YIELD_UNIT",
    archivedIngredientCount: 0,
    cost: productCostFixture(),
    retail: channelFixture(),
    wholesale: noPriceFixture(),
    ...overrides,
  };
}

export function productFixture(overrides: Partial<Product> = {}): Product {
  return {
    id: "prod-1",
    name: "Bolo de pote Ninho",
    active: true,
    recipe: recipeRef,
    recipeQuantity: 1,
    recipeQuantityMode: "YIELD_UNIT",
    items: [],
    archivedIngredientCount: 0,
    cost: productCostFixture({ extrasCost: 0, totalCost: 6.8 }),
    retail: channelFixture({ price: 11, grossProfit: 4.2, marginPercent: 38.18, status: "BELOW_TARGET", suggestedPrice: 13.6 }),
    wholesale: noPriceFixture(),
    createdAt: "2026-11-10T10:00:00Z",
    updatedAt: "2026-11-10T10:00:00Z",
    ...overrides,
  };
}

export function productSimulationFixture(overrides: Partial<ProductSimulation> = {}): ProductSimulation {
  return {
    recipe: recipeRef,
    recipeQuantityMode: "YIELD_UNIT",
    items: [],
    cost: productCostFixture(),
    retail: noPriceFixture({ targetMarginPercent: 50, suggestedPrice: 15 }),
    wholesale: noPriceFixture(),
    ...overrides,
  };
}

export function mockProducts(list: ProductSummary[]) {
  server.use(http.get(`${API}/api/v1/products`, () => HttpResponse.json(list)));
}

export function mockProduct(product: Product) {
  server.use(http.get(`${API}/api/v1/products/${product.id}`, () => HttpResponse.json(product)));
}

/** Answers every simulation with `build(body)` and returns the list of bodies it received. */
export function mockProductSimulation(
  build: (body: SimulateProductInput) => ProductSimulation = () => productSimulationFixture(),
) {
  const calls: SimulateProductInput[] = [];
  server.use(
    http.post(`${API}/api/v1/products/simulation`, async ({ request }) => {
      const body = (await request.json()) as SimulateProductInput;
      calls.push(body);
      return HttpResponse.json(build(body));
    }),
  );
  return calls;
}
import { describe, expect, it } from "vitest";
import type { Order } from "@/api/types";
import { buildOrderWhatsAppSummary } from "./summary";

function orderFixture(overrides: Partial<Order> = {}): Order {
  return {
    id: "order-1",
    orderNumber: 42,
    status: "CONFIRMED",
    customer: { id: "cust-1", name: "Ana Paula", type: "RETAIL", storeName: null },
    fulfillmentType: "DELIVERY",
    priceChannel: "RETAIL",
    deliveryAddress: "Rua das Flores, 120",
    deliveryDate: "2026-12-10",
    notes: "Escrever Parabéns no topo",
    items: [
      {
        productId: "prod-1",
        productName: "Brigadeiro Gourmet",
        quantity: 2,
        unitPrice: 45,
        unitCost: 20,
        subtotal: 90,
        issue: null,
      },
    ],
    subtotalAmount: 90,
    deliveryFee: 15,
    discount: 5,
    totalAmount: 100,
    payments: [],
    paidAmount: 40,
    balance: 60,
    paymentStatus: "PARTIAL",
    confirmedAt: "2026-12-05T10:00:00Z",
    deliveredAt: null,
    cancelledAt: null,
    createdAt: "2026-12-05T09:00:00Z",
    updatedAt: "2026-12-05T10:00:00Z",
    ...overrides,
  };
}

describe("buildOrderWhatsAppSummary", () => {
  it("formats confirmed delivery order with fee, discount, paid amount and balance", () => {
    const text = buildOrderWhatsAppSummary(orderFixture());
    expect(text).toContain("*Pedido #42 — Doce Encanto*");
    expect(text).toContain("Cliente: Ana Paula");
    expect(text).toContain("Entrega: 10/12/2026");
    expect(text).toContain("Endereço: Rua das Flores, 120");
    expect(text).toContain("- 2× Brigadeiro Gourmet");
    expect(text).toContain("Subtotal:");
    expect(text).toContain("Taxa de entrega:");
    expect(text).toContain("Desconto: −");
    expect(text).toContain("Valor pago:");
    expect(text).toContain("Saldo restante:");
    expect(text).toContain("Observações: Escrever Parabéns no topo");
  });

  it("formats pending quote without payment balance lines", () => {
    const text = buildOrderWhatsAppSummary(
      orderFixture({
        status: "PENDING",
        fulfillmentType: "PICKUP",
        deliveryAddress: null,
        deliveryFee: 0,
        discount: 0,
        totalAmount: 90,
        paidAmount: null,
        balance: null,
        notes: null,
      }),
    );
    expect(text).toContain("*Orçamento #42 — Doce Encanto*");
    expect(text).not.toContain("Subtotal:");
    expect(text).not.toContain("Saldo restante:");
  });
});

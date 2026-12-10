import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import type { Order } from "@/api/types";
import { messages } from "@/i18n/messages";
import { API, mockSession, USER_EMAIL } from "@/test/api";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";

const t = messages.orders;

function confirmedOrderFixture(): Order {
  return {
    id: "order-1",
    orderNumber: 7,
    status: "CONFIRMED",
    customer: { id: "cust-1", name: "Ana Paula", type: "RETAIL", storeName: null },
    fulfillmentType: "DELIVERY",
    priceChannel: "RETAIL",
    deliveryAddress: "Rua A, 10",
    deliveryDate: "2026-12-10",
    notes: "Sem nozes",
    items: [
      {
        productId: "prod-1",
        productName: "Brigadeiro",
        quantity: 2,
        unitPrice: 15,
        unitCost: 6,
        subtotal: 30,
        issue: null,
      },
    ],
    subtotalAmount: 30,
    deliveryFee: 10,
    discount: 5,
    totalAmount: 35,
    payments: [],
    paidAmount: 0,
    balance: 35,
    paymentStatus: "UNPAID",
    confirmedAt: "2026-12-05T10:00:00Z",
    deliveredAt: null,
    cancelledAt: null,
    createdAt: "2026-12-05T09:00:00Z",
    updatedAt: "2026-12-05T10:00:00Z",
  };
}

describe("order detail page — Fase 2 flows", () => {
  it("shows fee/discount breakdown, copies WhatsApp summary, and edits confirmed order details", async () => {
    mockSession(USER_EMAIL);
    let current = confirmedOrderFixture();
    const detailUpdates: unknown[] = [];

    server.use(
      http.get(`${API}/api/v1/orders/order-1`, () => HttpResponse.json(current)),
      http.get(`${API}/api/v1/customers/cust-1`, () =>
        HttpResponse.json({
          id: "cust-1",
          name: "Ana Paula",
          type: "RETAIL",
          phone: "11999998888",
          address: "Rua A, 10",
          storeName: null,
          notes: null,
          active: true,
        }),
      ),
      http.put(`${API}/api/v1/orders/order-1/details`, async ({ request }) => {
        const body = (await request.json()) as { deliveryDate: string; deliveryAddress?: string; notes?: string };
        detailUpdates.push(body);
        current = {
          ...current,
          deliveryDate: body.deliveryDate,
          deliveryAddress: body.deliveryAddress ?? current.deliveryAddress,
          notes: body.notes ?? null,
        };
        return HttpResponse.json(current);
      }),
    );

    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    renderApp("/orders/order-1");

    expect(await screen.findByText("Ana Paula")).toBeInTheDocument();
    expect(screen.getByText(t.detail.subtotal)).toBeInTheDocument();
    expect(screen.getByText(t.detail.deliveryFee)).toBeInTheDocument();
    expect(screen.getByText(t.detail.discount)).toBeInTheDocument();

    // Copy WhatsApp summary
    await user.click(screen.getByRole("button", { name: t.detail.copySummary }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0]?.[0]).toContain("*Pedido #7 — Doce Encanto*");

    // Edit confirmed order details (date/address/notes)
    await user.click(screen.getByRole("button", { name: t.detail.editDetails }));
    const addressInput = await screen.findByLabelText(t.editDetails.deliveryAddress);
    await user.clear(addressInput);
    await user.type(addressInput, "Rua Nova, 99");
    await user.click(screen.getByRole("button", { name: t.editDetails.save }));

    await waitFor(() =>
      expect(detailUpdates).toEqual([
        { deliveryDate: "2026-12-10", deliveryAddress: "Rua Nova, 99", notes: "Sem nozes" },
      ]),
    );
    expect(await screen.findByText("Rua Nova, 99")).toBeInTheDocument();
  });

  it("navigates to new order form prefilled when duplicating an order", async () => {
    mockSession(USER_EMAIL);
    const source = confirmedOrderFixture();
    server.use(
      http.get(`${API}/api/v1/orders/order-1`, () => HttpResponse.json(source)),
      http.get(`${API}/api/v1/customers/cust-1`, () =>
        HttpResponse.json({
          id: "cust-1",
          name: "Ana Paula",
          type: "RETAIL",
          phone: null,
          address: "Rua A, 10",
          storeName: null,
          notes: null,
          active: true,
        }),
      ),
      http.get(`${API}/api/v1/customers`, () =>
        HttpResponse.json([
          {
            id: "cust-1",
            name: "Ana Paula",
            type: "RETAIL",
            phone: null,
            address: "Rua A, 10",
            storeName: null,
            notes: null,
            active: true,
          },
        ]),
      ),
      http.get(`${API}/api/v1/products`, () =>
        HttpResponse.json([
          {
            id: "prod-1",
            name: "Brigadeiro",
            recipeId: "rec-1",
            recipeName: "Massa",
            active: true,
            archivedIngredientCount: 0,
            unitCost: 6,
            retail: { price: 15, grossProfit: 9, marginPercent: 60, status: "ON_TARGET", suggestedPrice: 12 },
            wholesale: { price: null, grossProfit: null, marginPercent: null, status: "NO_PRICE", suggestedPrice: 10 },
          },
        ]),
      ),
      http.post(`${API}/api/v1/orders/simulation`, () =>
        HttpResponse.json({
          priceChannel: "RETAIL",
          items: [
            { productId: "prod-1", productName: "Brigadeiro", quantity: 2, unitPrice: 15, unitCost: 6, subtotal: 30, issue: null },
          ],
          subtotalAmount: 30,
          deliveryFee: 10,
          discount: 5,
          totalAmount: 35,
        }),
      ),
    );

    const user = userEvent.setup();
    renderApp("/orders/order-1");

    await screen.findByText("Ana Paula");
    await user.click(screen.getByRole("button", { name: t.detail.duplicate }));

    expect(await screen.findByText(t.form.duplicatingFrom(7))).toBeInTheDocument();
    expect(screen.getByLabelText(t.form.deliveryAddress, { exact: false })).toHaveValue("Rua A, 10");
    expect(screen.getByLabelText(t.form.deliveryFee, { exact: false })).toHaveValue("10,00");
    expect(screen.getByLabelText(t.form.discount, { exact: false })).toHaveValue("5,00");
    expect(screen.getByLabelText(t.form.deliveryDate, { exact: false })).toHaveValue("");
  });

  it("resets unsaved edits when closing and reopening EditConfirmedDetailsDialog and rejects >2 decimal payment amounts", async () => {
    mockSession(USER_EMAIL);
    const current = confirmedOrderFixture();
    server.use(
      http.get(`${API}/api/v1/orders/order-1`, () => HttpResponse.json(current)),
      http.get(`${API}/api/v1/customers/cust-1`, () =>
        HttpResponse.json({
          id: "cust-1",
          name: "Ana Paula",
          type: "RETAIL",
          phone: null,
          address: "Rua A, 10",
          storeName: null,
          notes: null,
          active: true,
        }),
      ),
    );

    const user = userEvent.setup();
    renderApp("/orders/order-1");

    await screen.findByText("Ana Paula");

    // Edit and cancel without saving -> reopening must reset to original saved values
    await user.click(screen.getByRole("button", { name: t.detail.editDetails }));
    const addressInput = await screen.findByLabelText(t.editDetails.deliveryAddress);
    await user.clear(addressInput);
    await user.type(addressInput, "Endereço descartado");
    await user.click(screen.getByRole("button", { name: t.editDetails.cancel }));

    await user.click(screen.getByRole("button", { name: t.detail.editDetails }));
    expect(await screen.findByLabelText(t.editDetails.deliveryAddress)).toHaveValue("Rua A, 10");
    await user.click(screen.getByRole("button", { name: t.editDetails.cancel }));

    // RecordPaymentDialog rejects > 2 decimal places
    await user.click(screen.getAllByRole("button", { name: t.detail.registerPayment })[0]!);
    const amountInput = await screen.findByLabelText(t.payment.amount);
    await user.type(amountInput, "10,123");
    await user.click(screen.getByRole("button", { name: t.payment.submit }));
    expect(await screen.findByText(t.payment.invalidAmount)).toBeInTheDocument();
  });
});

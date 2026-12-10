import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/problem";
import { mapOrderServerErrors, parseOptionalMoney, toOrderInput, validateOrderDraft } from "./payload";
import type { OrderDraft } from "./schemas";

const validDraft: OrderDraft = {
  customerId: "customer-1",
  fulfillmentType: "PICKUP",
  deliveryAddress: "Ignored for pickup",
  deliveryDate: "2025-03-10",
  deliveryFee: "15,00",
  discount: "",
  notes: "  Leave at the front desk  ",
  items: [{ productId: "product-1", quantity: 2 }],
};

describe("order payload", () => {
  it("omits delivery address and delivery fee for pickup and trims optional notes", () => {
    expect(toOrderInput(validDraft)).toEqual({
      customerId: "customer-1",
      fulfillmentType: "PICKUP",
      deliveryDate: "2025-03-10",
      notes: "Leave at the front desk",
      items: [{ productId: "product-1", quantity: 2 }],
    });
  });

  it("includes parsed delivery fee and discount on delivery orders", () => {
    expect(
      toOrderInput({
        ...validDraft,
        fulfillmentType: "DELIVERY",
        deliveryAddress: "Rua A, 10",
        deliveryFee: "12,50",
        discount: "5,00",
      }),
    ).toEqual({
      customerId: "customer-1",
      fulfillmentType: "DELIVERY",
      deliveryAddress: "Rua A, 10",
      deliveryDate: "2025-03-10",
      deliveryFee: 12.5,
      discount: 5,
      notes: "Leave at the front desk",
      items: [{ productId: "product-1", quantity: 2 }],
    });
  });

  it("requires a delivery address and at least one valid item", () => {
    const result = validateOrderDraft({
      ...validDraft,
      fulfillmentType: "DELIVERY",
      deliveryAddress: " ",
      items: [{ productId: "product-1", quantity: 0 }],
    });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.map((issue) => issue.path[0])).toEqual(["items", "deliveryAddress"]);
  });

  it("rejects invalid delivery fee or discount values", () => {
    const result = validateOrderDraft({
      ...validDraft,
      fulfillmentType: "DELIVERY",
      deliveryAddress: "Rua A, 10",
      deliveryFee: "-5",
      discount: "10,123",
    });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.map((issue) => issue.path[0])).toEqual(["deliveryFee", "discount"]);
  });

  it("does not accept an empty order", () => {
    const result = validateOrderDraft({ ...validDraft, items: [] });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.some((issue) => issue.path[0] === "items")).toBe(true);
  });

  it("enforces MAX_MONEY and 255/1000 character limits", () => {
    expect(parseOptionalMoney("10000000000")).toBeNull();

    const result = validateOrderDraft({
      ...validDraft,
      fulfillmentType: "DELIVERY",
      deliveryAddress: "A".repeat(256),
      notes: "B".repeat(1001),
    });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.map((issue) => issue.path[0])).toEqual(["deliveryAddress", "notes"]);
  });

  it("maps VALIDATION_FAILED fieldErrors and business codes back to form fields", () => {
    const error = new ApiError(400, {
      status: 400,
      code: "VALIDATION_FAILED",
      errors: [
        { field: "deliveryAddress", code: "Size" },
        { field: "items[0].quantity", code: "Positive" },
        { field: "unknownField", code: "NotNull" },
      ],
    });

    const mapped = mapOrderServerErrors(error);
    expect(mapped.fieldErrors.deliveryAddress).toBeTruthy();
    expect(mapped.fieldErrors.items).toBeTruthy();
    expect(mapped.formError).toBeTruthy();

    const businessError = new ApiError(422, {
      status: 422,
      code: "DISCOUNT_EXCEEDS_TOTAL",
    });
    const mappedBusiness = mapOrderServerErrors(businessError);
    expect(mappedBusiness.fieldErrors.discount).toBeTruthy();
    expect(mappedBusiness.formError).toBeNull();
  });
});

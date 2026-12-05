import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/messages";
import { settingsSchema } from "./schemas";

const v = messages.validation;
const range = messages.settings.validation.marginRange;
const laborRange = messages.settings.validation.hourlyLaborRateRange;

function messageOf(input: Record<string, string>, field: string) {
  const result = settingsSchema.safeParse(input);
  if (result.success) return undefined;
  return result.error.issues.find((issue) => issue.path[0] === field)?.message;
}

describe("settingsSchema", () => {
  it("reads margins and hourly labor rate in pt-BR", () => {
    const result = settingsSchema.safeParse({
      targetMarginRetail: "42,5",
      targetMarginWholesale: "30",
      hourlyLaborRate: "20,00",
    });

    expect(result.data).toEqual({
      targetMarginRetail: 42.5,
      targetMarginWholesale: 30,
      hourlyLaborRate: 20,
    });
  });

  it("accepts the boundaries 0 and 99,99", () => {
    const result = settingsSchema.safeParse({
      targetMarginRetail: "0",
      targetMarginWholesale: "99,99",
      hourlyLaborRate: "0",
    });

    expect(result.data).toEqual({
      targetMarginRetail: 0,
      targetMarginWholesale: 99.99,
      hourlyLaborRate: 0,
    });
  });

  it("rejects out of range margins and labor rates", () => {
    expect(messageOf({ targetMarginRetail: "100", targetMarginWholesale: "30", hourlyLaborRate: "20" }, "targetMarginRetail")).toBe(range);
    expect(messageOf({ targetMarginRetail: "30", targetMarginWholesale: "250", hourlyLaborRate: "20" }, "targetMarginWholesale")).toBe(range);
    expect(messageOf({ targetMarginRetail: "30", targetMarginWholesale: "20", hourlyLaborRate: "100000" }, "hourlyLaborRate")).toBe(laborRange);
  });

  it("rejects more than two decimals instead of rounding", () => {
    expect(messageOf({ targetMarginRetail: "50,123", targetMarginWholesale: "30", hourlyLaborRate: "20" }, "targetMarginRetail")).toBe(v.decimals(2));
    expect(messageOf({ targetMarginRetail: "50", targetMarginWholesale: "30", hourlyLaborRate: "20,123" }, "hourlyLaborRate")).toBe(v.decimals(2));
  });

  it("rejects blank and unreadable values", () => {
    expect(messageOf({ targetMarginRetail: "", targetMarginWholesale: "30", hourlyLaborRate: "20" }, "targetMarginRetail")).toBe(v.required);
    expect(messageOf({ targetMarginRetail: "abc", targetMarginWholesale: "30", hourlyLaborRate: "20" }, "targetMarginRetail")).toBe(v.decimalInvalid);
    expect(messageOf({ targetMarginRetail: "-5", targetMarginWholesale: "30", hourlyLaborRate: "20" }, "targetMarginRetail")).toBe(v.decimalInvalid);
    expect(messageOf({ targetMarginRetail: "50", targetMarginWholesale: "30", hourlyLaborRate: "" }, "hourlyLaborRate")).toBe(v.required);
    expect(messageOf({ targetMarginRetail: "50", targetMarginWholesale: "30", hourlyLaborRate: "-1" }, "hourlyLaborRate")).toBe(v.decimalInvalid);
  });
});
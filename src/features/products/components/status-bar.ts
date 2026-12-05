import type { MarginStatus } from "@/api/types";

export const BAR: Record<MarginStatus, string> = {
  ON_TARGET: "bg-[#00523b]",
  BELOW_TARGET: "bg-amber-500",
  LOSS: "bg-destructive",
  NO_PRICE: "bg-muted-foreground",
};

import { ArrowDown, ArrowUp } from "lucide-react";
import { messages } from "@/i18n/messages";
import { formatVariation, variationTrend } from "@/lib/format";
import { cn } from "@/lib/utils";

const styles = {
  up: "bg-[#f4e9e1] text-[#1c1917]",
  down: "bg-[#abf1d1] text-[#2a6f52]",
  flat: "bg-[#efeeeb] text-[#6e625b]",
};

export function VariationBadge({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <span title={messages.ingredients.noVariation} className="text-muted-foreground">
        <span aria-hidden>—</span>
        <span className="sr-only">{messages.ingredients.noVariation}</span>
      </span>
    );
  }
  const trend = variationTrend(value);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold",
        styles[trend],
      )}
    >
      {trend === "up" && <ArrowUp aria-hidden className="size-3" />}
      {trend === "down" && <ArrowDown aria-hidden className="size-3" />}
      {formatVariation(value)}
    </span>
  );
}
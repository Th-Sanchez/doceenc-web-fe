import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messages } from "@/i18n/messages";
import { cn } from "@/lib/utils";

interface Props {
  page: number;
  pageCount: number;
  shown: number;
  total: number;
  summary?: (shown: number, total: number) => string;
  onChange: (page: number) => void;
}

function visiblePages(page: number, pageCount: number): (number | "ellipsis")[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);
  if (start > 2) pages.push("ellipsis");
  for (let current = start; current <= end; current++) pages.push(current);
  if (end < pageCount - 1) pages.push("ellipsis");
  pages.push(pageCount);
  return pages;
}

export function Pagination({ page, pageCount, shown, total, summary, onChange }: Props) {
  const t = messages.ingredients.pagination;
  const entries = visiblePages(page, pageCount);
  return (
    <nav aria-label={t.label} className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>{(summary ?? t.summary)(shown, total)}</span>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-label={t.previous}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="size-8 px-0"
        >
          <ChevronLeft aria-hidden className="size-4" />
        </Button>
        {entries.map((entry, index) =>
          entry === "ellipsis" ? (
            <span key={`ellipsis-${index}`} aria-hidden className="px-1 text-xs text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={entry}
              variant="outline"
              size="sm"
              aria-label={t.page(entry, pageCount)}
              aria-current={page === entry ? "page" : undefined}
              onClick={() => onChange(entry)}
              className={cn("size-8 px-0", page === entry && "border-primary bg-primary text-primary-foreground hover:bg-primary")}
            >
              {entry}
            </Button>
          ),
        )}
        <Button
          variant="outline"
          size="sm"
          aria-label={t.next}
          disabled={page >= pageCount}
          onClick={() => onChange(page + 1)}
          className="size-8 px-0"
        >
          <ChevronRight aria-hidden className="size-4" />
        </Button>
      </div>
    </nav>
  );
}
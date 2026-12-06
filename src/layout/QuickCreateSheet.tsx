import { ArrowRight, ChevronRight, ClipboardList, UserPlus, X } from "lucide-react";
import { Link } from "react-router";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { messages } from "@/i18n/messages";

const q = messages.nav.quickSheet;

const MENU_STEPS = [
  { step: "1", to: "/ingredients/new", title: q.step1Title, hint: q.step1Hint },
  { step: "2", to: "/recipes/new", title: q.step2Title, hint: q.step2Hint },
  { step: "3", to: "/products/new", title: q.step3Title, hint: q.step3Hint },
] as const;

export function QuickCreateSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const close = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-t-3xl p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:max-w-md sm:rounded-3xl">
        <div className="mx-auto mb-1 h-1 w-10 rounded-full bg-[#ded8d0] sm:hidden" aria-hidden />

        <div className="flex items-start justify-between gap-3">
          <div>
            <DialogTitle className="font-display text-xl font-bold text-foreground">{q.title}</DialogTitle>
            <DialogDescription className="mt-0.5 text-sm text-muted-foreground">{q.subtitle}</DialogDescription>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={messages.toast.dismiss}
            className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <Link
          to="/orders/new"
          onClick={close}
          className="flex items-center gap-3.5 rounded-2xl bg-primary p-4 text-primary-foreground shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#b85d3b]/25 text-[#f4a688]">
            <ClipboardList aria-hidden className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-base font-bold leading-snug">{q.newOrder}</span>
            <span className="mt-0.5 block text-xs text-white/75">{q.newOrderHint}</span>
          </span>
          <ArrowRight aria-hidden className="size-5 shrink-0 text-white/80" />
        </Link>

        <div className="flex flex-col gap-2">
          <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            {q.menuSection}
          </p>
          <div className="flex flex-col gap-2">
            {MENU_STEPS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={close}
                className="flex items-center gap-3 rounded-2xl border bg-[#faf9f6] px-3.5 py-3 transition-colors hover:bg-[#f4e9e1]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f4e9e1] text-xs font-bold text-[#b85d3b]">
                  {item.step}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">{item.title}</span>
                  <span className="block text-xs text-muted-foreground">{item.hint}</span>
                </span>
                <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>

        <Link
          to="/customers/new"
          onClick={close}
          className="flex items-center gap-3 rounded-2xl border bg-card px-3.5 py-3 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
            <UserPlus aria-hidden className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-foreground">{q.newCustomer}</span>
            <span className="block text-xs text-muted-foreground">{q.newCustomerHint}</span>
          </span>
          <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      </DialogContent>
    </Dialog>
  );
}

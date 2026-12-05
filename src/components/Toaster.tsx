import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { messages } from "@/i18n/messages";
import { dismissToast, useToasts } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function Toaster() {
  const toasts = useToasts();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-center gap-2 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:top-auto lg:items-end"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role={item.tone === "error" ? "alert" : "status"}
          className={cn(
            "pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-xl border bg-card px-4 py-3 text-sm font-medium shadow-lg",
            item.tone === "success" ? "border-emerald-200 text-foreground" : "border-destructive/30 text-destructive",
          )}
        >
          {item.tone === "success" ? (
            <CheckCircle2 aria-hidden className="size-4 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle aria-hidden className="size-4 shrink-0 text-destructive" />
          )}
          <span className="min-w-0 flex-1">{item.message}</span>
          <button
            type="button"
            aria-label={messages.toast.dismiss}
            onClick={() => dismissToast(item.id)}
            className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

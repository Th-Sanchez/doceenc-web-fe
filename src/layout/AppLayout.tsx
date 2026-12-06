import {
  ArrowLeft,
  ChefHat,
  ClipboardList,
  Home,
  LogOut,
  Plus,
  Settings,
  Wallet,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import logoIcon from "@/assets/login-logo.svg";
import { useLogout, useSession } from "@/auth/session";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { messages } from "@/i18n/messages";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { QuickCreateSheet } from "./QuickCreateSheet";
import { routeMetaFor } from "./routeMeta";

type PillarId = "home" | "orders" | "kitchen" | "finance";

interface PillarDef {
  id: PillarId;
  to: string;
  label: string;
  hint?: string;
  badge?: string;
  icon: typeof Home;
  matches: (pathname: string) => boolean;
}

const PILLARS: PillarDef[] = [
  {
    id: "home",
    to: "/",
    label: messages.nav.home,
    icon: Home,
    matches: (path) => path === "/",
  },
  {
    id: "orders",
    to: "/orders",
    label: messages.nav.orders,
    hint: messages.nav.ordersHint,
    icon: ClipboardList,
    matches: (path) =>
      path === "/orders" ||
      path.startsWith("/orders/") ||
      path === "/production" ||
      path.startsWith("/production/") ||
      path === "/customers" ||
      path.startsWith("/customers/"),
  },
  {
    id: "kitchen",
    to: "/products",
    label: messages.nav.kitchen,
    badge: messages.nav.kitchenHint,
    icon: ChefHat,
    matches: (path) =>
      path === "/products" ||
      path.startsWith("/products/") ||
      path === "/recipes" ||
      path.startsWith("/recipes/") ||
      path === "/ingredients" ||
      path.startsWith("/ingredients/"),
  },
  {
    id: "finance",
    to: "/reports",
    label: messages.nav.finance,
    hint: messages.nav.financeHint,
    icon: Wallet,
    matches: (path) =>
      path === "/reports" ||
      path.startsWith("/reports/") ||
      path === "/settings" ||
      path.startsWith("/settings/"),
  },
];

function Brand({ subtitle = messages.login.brandSubtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#b85d3b] shadow-xs">
        <img src={logoIcon} alt="" className="size-5" />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-lg font-bold leading-5 text-foreground">{messages.login.brand}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{subtitle}</span>
      </span>
    </div>
  );
}

function UserMenu({
  email,
  onLogout,
  onSettings,
  pending,
}: {
  email: string | undefined;
  onLogout: () => void;
  onSettings: () => void;
  pending: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={messages.nav.userMenu}
          className="flex size-9 items-center justify-center rounded-full bg-[#f4e9e1] text-xs font-bold text-[#b85d3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {email?.slice(0, 1).toUpperCase()}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <p className="px-3 py-2 text-xs text-muted-foreground">{email}</p>
        <DropdownMenuItem onSelect={onSettings}>{messages.nav.settings}</DropdownMenuItem>
        <DropdownMenuItem disabled={pending} onSelect={onLogout}>
          {messages.nav.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EmailText({ email }: { email: string }) {
  const at = email.indexOf("@");
  if (at < 0) return <>{email}</>;
  return (
    <>
      {email.slice(0, at)}
      <wbr />
      {email.slice(at)}
    </>
  );
}

export function AppLayout() {
  const session = useSession();
  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  // One layout at a time so assistive tech and tests never see duplicated landmarks.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [quickOpen, setQuickOpen] = useState(false);
  const meta = routeMetaFor(location.pathname);
  const isFormRoute = meta?.form !== undefined;

  useEffect(() => {
    const pageTitle = meta?.form?.title ?? meta?.section;
    document.title = pageTitle ? `${pageTitle} · ${messages.appName}` : messages.appName;
  }, [meta]);

  const onLogout = () => {
    logout.mutate(undefined, { onSettled: () => navigate("/login", { replace: true }) });
  };

  const leftMobilePillars = PILLARS.slice(0, 2);
  const rightMobilePillars = PILLARS.slice(2, 4);

  return (
    <div className={cn("min-h-screen bg-[#faf9f6]", isDesktop && "grid grid-cols-[15.5rem_minmax(0,1fr)]")}>
      {isDesktop && (
        <aside className="sticky top-0 flex h-screen flex-col gap-5 border-r bg-card p-4">
          <div className="px-1 pt-1">
            <Brand />
          </div>

          <Button
            type="button"
            onClick={() => navigate("/orders/new")}
            className="h-11 w-full rounded-full font-semibold shadow-xs"
          >
            <Plus aria-hidden className="size-4" />
            {messages.orders.new}
          </Button>

          <nav aria-label={messages.nav.main} className="flex flex-col gap-1.5">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const active = pillar.matches(location.pathname);
              return (
                <Link
                  key={pillar.id}
                  to={pillar.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "bg-primary text-primary-foreground shadow-xs" : "text-foreground hover:bg-[#faf9f6]",
                  )}
                >
                  <Icon aria-hidden className={cn("size-4 shrink-0", active ? "text-white" : "text-muted-foreground")} />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-tight">{pillar.label}</span>
                    {pillar.hint && (
                      <span
                        className={cn(
                          "mt-0.5 block truncate text-[11px] font-normal",
                          active ? "text-white/75" : "text-muted-foreground",
                        )}
                      >
                        {pillar.hint}
                      </span>
                    )}
                  </span>
                  {pillar.badge && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide",
                        active ? "bg-[#b85d3b] text-white" : "bg-[#f4e9e1] text-[#b85d3b]",
                      )}
                    >
                      {pillar.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto flex flex-col gap-3 rounded-2xl border bg-[#faf9f6] p-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f4e9e1] text-xs font-bold text-[#b85d3b]"
              >
                {session.data?.email?.slice(0, 1).toUpperCase()}
              </span>
              <span title={session.data?.email} className="min-w-0 flex-1 text-xs leading-snug text-foreground wrap-anywhere">
                <EmailText email={session.data?.email ?? ""} />
              </span>
              <Link
                to="/settings"
                aria-label={messages.nav.settings}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Settings aria-hidden className="size-4" />
              </Link>
            </div>
            <Button variant="outline" size="sm" onClick={onLogout} disabled={logout.isPending} className="w-full rounded-xl">
              <LogOut aria-hidden className="size-4" />
              {messages.nav.logout}
            </Button>
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-col">
        {(!isDesktop || isFormRoute) && (
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-card/95 px-4 backdrop-blur-xs lg:hidden">
            {isFormRoute ? (
              <div className="flex w-full items-center justify-between">
                <Link
                  to={meta?.form?.backTo ?? "/"}
                  aria-label={messages.nav.back}
                  className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
                >
                  <ArrowLeft aria-hidden className="size-5" />
                </Link>
                <span className="flex flex-1 items-center justify-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-xl bg-[#b85d3b]">
                    <img src={logoIcon} alt="" className="size-3.5" />
                  </span>
                  <h1 className="font-display text-lg font-bold">{meta?.form?.title}</h1>
                </span>
                <UserMenu
                  email={session.data?.email}
                  onLogout={onLogout}
                  onSettings={() => navigate("/settings")}
                  pending={logout.isPending}
                />
              </div>
            ) : (
              <>
                <Brand subtitle={meta?.mobileSection} />
                <UserMenu
                  email={session.data?.email}
                  onLogout={onLogout}
                  onSettings={() => navigate("/settings")}
                  pending={logout.isPending}
                />
              </>
            )}
          </header>
        )}

        <main
          className={cn(
            "mx-auto w-full max-w-6xl px-4",
            isDesktop ? "py-7 lg:px-8" : "pb-28 pt-4",
            !isDesktop && isFormRoute && "pb-8",
          )}
        >
          <Suspense
            fallback={
              <div role="status" aria-label={messages.loading} className="flex min-h-[40vh] items-center justify-center p-6">
                <div className="h-24 w-full max-w-2xl animate-pulse rounded-2xl bg-muted/70" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>

      {!isDesktop && !isFormRoute && (
        <>
          <nav
            aria-label={messages.nav.main}
            className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 items-end border-t bg-card/98 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(28,25,23,0.04)] backdrop-blur-xs"
          >
            {leftMobilePillars.map((pillar) => {
              const Icon = pillar.icon;
              const active = pillar.matches(location.pathname);
              return (
                <Link
                  key={pillar.id}
                  to={pillar.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "mx-auto flex w-full max-w-[72px] flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] font-semibold transition-colors",
                    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                  <span>{pillar.label}</span>
                </Link>
              );
            })}

            <div className="flex justify-center">
              <button
                type="button"
                aria-label={messages.nav.quickAdd}
                aria-expanded={quickOpen}
                aria-haspopup="dialog"
                onClick={() => setQuickOpen(true)}
                className="-mt-6 flex size-13 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-card transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus aria-hidden className="size-6" />
              </button>
            </div>

            {rightMobilePillars.map((pillar) => {
              const Icon = pillar.icon;
              const active = pillar.matches(location.pathname);
              return (
                <Link
                  key={pillar.id}
                  to={pillar.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "mx-auto flex w-full max-w-[72px] flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] font-semibold transition-colors",
                    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                  <span>{pillar.label}</span>
                </Link>
              );
            })}
          </nav>

          <QuickCreateSheet open={quickOpen} onOpenChange={setQuickOpen} />
        </>
      )}
    </div>
  );
}

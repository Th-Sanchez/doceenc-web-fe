import { Suspense, useEffect } from "react";
import { ArrowLeft, BookOpen, ChefHat, ClipboardList, Home, LogOut, Package, Settings, Tag, Users } from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import logoIcon from "@/assets/login-logo.svg";
import { useLogout, useSession } from "@/auth/session";
import { Button } from "@/components/ui/button";
import { messages } from "@/i18n/messages";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { routeMetaFor } from "./routeMeta";

/** Each slice adds its entries here (products, settings...). */
const navItems = [
  { to: "/", label: messages.nav.home, end: true, icon: Home },
  { to: "/ingredients", label: messages.nav.ingredients, end: false, icon: Package },
  { to: "/recipes", label: messages.nav.recipes, end: false, icon: BookOpen },
  { to: "/products", label: messages.nav.products, end: false, icon: Tag },
  { to: "/customers", label: messages.nav.customers, end: false, icon: Users },
  { to: "/orders", label: messages.nav.orders, end: false, icon: ClipboardList },
  { to: "/production", label: messages.nav.production, end: false, icon: ChefHat },
];
const comingSoon = [
  { label: messages.nav.reports },
];
const defaultMobileItems = [
  ...navItems.slice(0, 3),
  { to: "/products", label: messages.nav.productsShort, end: false, icon: Tag },
  { to: "/customers", label: messages.nav.customers, end: false, icon: Users },
  { to: "/orders", label: messages.nav.ordersShort, end: false, icon: ClipboardList },
  { to: "/production", label: messages.nav.productionShort, end: false, icon: ChefHat },
];

function Brand({ subtitle = messages.login.brandSubtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary">
        <img src={logoIcon} alt="" />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-lg font-semibold leading-5 text-primary">{messages.login.brand}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{subtitle}</span>
      </span>
    </div>
  );
}

function UserMenu({ email, onLogout, onSettings, pending }: { email: string | undefined; onLogout: () => void; onSettings: () => void; pending: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={messages.nav.userMenu}
          className="flex size-9 items-center justify-center rounded-full bg-[#f9d8d2] text-xs font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
  // One layout at a time. Rendering both and hiding one with CSS would duplicate landmarks and
  // controls for assistive technology (and in tests, where no stylesheet is applied).
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const meta = routeMetaFor(location.pathname);
  const isFormRoute = meta?.form !== undefined;

  useEffect(() => {
    const pageTitle = meta?.form?.title ?? meta?.section;
    document.title = pageTitle ? `${pageTitle} · ${messages.appName}` : messages.appName;
  }, [meta]);

  const onLogout = () => {
    logout.mutate(undefined, { onSettled: () => navigate("/login", { replace: true }) });
  };

  const logoutButton = (
    <Button variant="outline" size="sm" onClick={onLogout} disabled={logout.isPending} className="w-full">
      <LogOut aria-hidden className="size-4" />
      {messages.nav.logout}
    </Button>
  );

  return (
    <div className={cn("min-h-screen bg-[#fbf9f6]", isDesktop && "grid grid-cols-[16rem_minmax(0,1fr)]")}>
      {isDesktop && (
        <aside className="sticky top-0 flex h-screen flex-col gap-6 border-r bg-card p-4">
          <div className="px-2 pt-2">
            <Brand />
          </div>
          <nav aria-label={messages.nav.main} className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[11px] font-bold tracking-wider text-muted-foreground">
              {messages.nav.operational}
            </p>
            {navItems.map(({ to, label, end, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted",
                    isActive && "bg-primary text-primary-foreground hover:bg-primary",
                  )
                }
              >
                <Icon aria-hidden className="size-4" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[11px] font-bold tracking-wider text-muted-foreground">{messages.nav.soon}</p>
            {comingSoon.map(({ label }) => (
              <span
                key={label}
                aria-disabled="true"
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-muted-foreground"
              >
                {label}
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px]">{messages.nav.soonBadge}</span>
              </span>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-3 rounded-xl bg-muted p-3">
            <div className="flex items-center gap-2">
              <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {session.data?.email?.slice(0, 1).toUpperCase()}
              </span>
              <span title={session.data?.email} className="min-w-0 flex-1 text-sm leading-snug wrap-anywhere">
                <EmailText email={session.data?.email ?? ""} />
              </span>
              <Link
                to="/settings"
                aria-label={messages.nav.settings}
                className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Settings aria-hidden className="size-4" />
              </Link>
            </div>
            {logoutButton}
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-card px-4 lg:px-6">
          {isDesktop ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-primary">{messages.login.brand}</span>
              <span aria-hidden className="text-muted-foreground">/</span>
              <span className="text-muted-foreground">{meta?.section ?? messages.nav.home}</span>
            </div>
          ) : isFormRoute ? (
            <div className="flex w-full items-center justify-between">
              <Link to={meta?.form?.backTo ?? "/"} aria-label={messages.nav.back} className="flex size-9 items-center justify-center">
                <ArrowLeft aria-hidden className="size-5" />
              </Link>
              <span className="flex flex-1 items-center justify-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-[#f9d8d2]">
                  <img src={logoIcon} alt="" className="size-4" />
                </span>
                <h1 className="font-display text-lg font-semibold">{meta?.form?.title}</h1>
              </span>
              <UserMenu email={session.data?.email} onLogout={onLogout} onSettings={() => navigate("/settings")} pending={logout.isPending} />
            </div>
          ) : (
            <>
              <Brand subtitle={meta?.mobileSection} />
              <UserMenu email={session.data?.email} onLogout={onLogout} onSettings={() => navigate("/settings")} pending={logout.isPending} />
            </>
          )}
        </header>
        <main
          className={cn(
            "mx-auto w-full max-w-7xl px-4",
            isDesktop ? "py-6 lg:px-6" : "pb-28 pt-3",
            !isDesktop && isFormRoute && "pb-6",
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
        <nav
          aria-label={messages.nav.main}
          className="fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto border-t bg-card px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
        >
          {defaultMobileItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex min-w-[54px] flex-1 shrink-0 flex-col items-center gap-1 whitespace-nowrap rounded-xl px-1 py-1.5 text-[10px] font-medium text-muted-foreground",
                    isActive && "bg-[#f9d8d2] text-primary",
                  )
                }
              >
                <Icon aria-hidden className="size-5" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      )}
    </div>
  );
}
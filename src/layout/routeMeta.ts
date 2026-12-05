import { matchPath } from "react-router";
import { messages } from "@/i18n/messages";

export interface RouteMeta {
  pattern: string;
  /** Breadcrumb label on desktop. */
  section: string;
  /** Short label shown below the brand on the mobile shell. */
  mobileSection?: string;
  /** Pages with this swap the mobile header for "back + title" and hide the bottom navigation. */
  form?: { title: string; backTo: string };
}

/**
 * One place that knows how each page presents itself in the shell, so AppLayout has no
 * per-feature path checks. Each slice adds its entries here (the app uses <Routes>, not a data
 * router, so route `handle`/useMatches is not available).
 */
const routes: RouteMeta[] = [
  { pattern: "/", section: messages.nav.home },
  { pattern: "/ingredients", section: messages.nav.ingredientManagement },
  {
    pattern: "/ingredients/new",
    section: messages.nav.ingredientManagement,
    form: { title: messages.ingredientForm.newTitle, backTo: "/ingredients" },
  },
  {
    pattern: "/ingredients/:id/edit",
    section: messages.nav.ingredientManagement,
    form: { title: messages.ingredientForm.editTitle, backTo: "/ingredients" },
  },
  {
    pattern: "/ingredients/:id/price",
    section: messages.nav.ingredientManagement,
    form: { title: messages.priceForm.title, backTo: "/ingredients" },
  },
  { pattern: "/recipes", section: messages.nav.recipeBook, mobileSection: messages.nav.recipes },
  {
    pattern: "/recipes/new",
    section: messages.nav.recipeBook,
    mobileSection: messages.nav.recipes,
    form: { title: messages.recipeForm.newTitle, backTo: "/recipes" },
  },
  {
    pattern: "/recipes/:id/edit",
    section: messages.nav.recipeBook,
    mobileSection: messages.nav.recipes,
    form: { title: messages.recipeForm.editTitle, backTo: "/recipes" },
  },
  {
    pattern: "/recipes/:id",
    section: messages.nav.recipeBook,
    mobileSection: messages.nav.recipes,
    form: { title: messages.recipeSheet.title, backTo: "/recipes" },
  },
  { pattern: "/products", section: messages.nav.pricing, mobileSection: messages.nav.products },
  {
    pattern: "/products/new",
    section: messages.nav.pricing,
    mobileSection: messages.nav.products,
    form: { title: messages.productForm.newTitle, backTo: "/products" },
  },
  {
    pattern: "/products/:id/edit",
    section: messages.nav.pricing,
    mobileSection: messages.nav.products,
    form: { title: messages.productForm.editTitle, backTo: "/products" },
  },
  { pattern: "/customers", section: messages.nav.customers, mobileSection: messages.nav.customers },
  {
    pattern: "/customers/new",
    section: messages.nav.customers,
    mobileSection: messages.nav.customers,
    form: { title: messages.customerForm.newTitle, backTo: "/customers" },
  },
  {
    pattern: "/customers/:id/edit",
    section: messages.nav.customers,
    mobileSection: messages.nav.customers,
    form: { title: messages.customerForm.editTitle, backTo: "/customers" },
  },
  { pattern: "/orders", section: messages.nav.orders, mobileSection: messages.nav.orders },
  {
    pattern: "/orders/new",
    section: messages.nav.orders,
    mobileSection: messages.nav.orders,
    form: { title: messages.orders.form.newTitle, backTo: "/orders" },
  },
  {
    pattern: "/orders/:id/edit",
    section: messages.nav.orders,
    mobileSection: messages.nav.orders,
    form: { title: messages.orders.form.editTitle, backTo: "/orders" },
  },
  {
    pattern: "/orders/:id",
    section: messages.nav.orders,
    mobileSection: messages.nav.orders,
    form: { title: messages.orders.detail.title, backTo: "/orders" },
  },
  { pattern: "/production", section: messages.nav.production, mobileSection: messages.nav.production },
  { pattern: "/reports", section: messages.nav.reports, mobileSection: messages.nav.reports },
  {
    pattern: "/settings",
    section: messages.nav.settings,
    form: { title: messages.settings.title, backTo: "/" },
  },
];

export function routeMetaFor(pathname: string): RouteMeta | null {
  return routes.find((route) => matchPath({ path: route.pattern, end: true }, pathname)) ?? null;
}
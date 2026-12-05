import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import { RequireAuth } from "@/auth/RequireAuth";
import { messages } from "@/i18n/messages";
import { AppLayout } from "@/layout/AppLayout";

const LoginPage = lazy(() => import("@/auth/LoginPage").then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import("@/features/dashboard/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const IngredientsPage = lazy(() => import("@/features/ingredients/pages/IngredientsPage").then((m) => ({ default: m.IngredientsPage })));
const NewIngredientPage = lazy(() => import("@/features/ingredients/pages/NewIngredientPage").then((m) => ({ default: m.NewIngredientPage })));
const EditIngredientPage = lazy(() => import("@/features/ingredients/pages/EditIngredientPage").then((m) => ({ default: m.EditIngredientPage })));
const AdjustPricePage = lazy(() => import("@/features/ingredients/pages/AdjustPricePage").then((m) => ({ default: m.AdjustPricePage })));
const RecipesPage = lazy(() => import("@/features/recipes/pages/RecipePage").then((m) => ({ default: m.RecipesPage })));
const RecipeDetailPage = lazy(() => import("@/features/recipes/pages/RecipeDetailPage").then((m) => ({ default: m.RecipeDetailPage })));
const NewRecipePage = lazy(() => import("@/features/recipes/pages/NewRecipePage").then((m) => ({ default: m.NewRecipePage })));
const EditRecipePage = lazy(() => import("@/features/recipes/pages/EditRecipePage").then((m) => ({ default: m.EditRecipePage })));
const ProductsPage = lazy(() => import("@/features/products/pages/ProductsPage").then((m) => ({ default: m.ProductsPage })));
const NewProductPage = lazy(() => import("@/features/products/pages/NewProductPage").then((m) => ({ default: m.NewProductPage })));
const EditProductPage = lazy(() => import("@/features/products/pages/EditProductPage").then((m) => ({ default: m.EditProductPage })));
const CustomersPage = lazy(() => import("@/features/customers/pages/CustomersPage").then((m) => ({ default: m.CustomersPage })));
const CustomerFormPage = lazy(() => import("@/features/customers/pages/CustomerFormPage").then((m) => ({ default: m.CustomerFormPage })));
const OrdersPage = lazy(() => import("@/features/orders/pages/OrdersPage").then((m) => ({ default: m.OrdersPage })));
const OrderFormPage = lazy(() => import("@/features/orders/pages/OrderFormPage").then((m) => ({ default: m.OrderFormPage })));
const OrderDetailPage = lazy(() => import("@/features/orders/pages/OrderDetailPage").then((m) => ({ default: m.OrderDetailPage })));
const ProductionPage = lazy(() => import("@/features/production/pages/ProductionPage").then((m) => ({ default: m.ProductionPage })));
const ReportsPage = lazy(() => import("@/features/reports/pages/ReportsPage").then((m) => ({ default: m.ReportsPage })));
const SettingsPage = lazy(() => import("@/features/settings/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

function RouteFallback() {
  return (
    <div role="status" aria-label={messages.loading} className="flex min-h-[40vh] items-center justify-center p-6">
      <div className="h-24 w-full max-w-2xl animate-pulse rounded-2xl bg-muted/70" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="ingredients" element={<IngredientsPage />} />
            <Route path="ingredients/new" element={<NewIngredientPage />} />
            <Route path="ingredients/:id/edit" element={<EditIngredientPage />} />
            <Route path="ingredients/:id/price" element={<AdjustPricePage />} />
            <Route path="recipes" element={<RecipesPage />} />
            <Route path="recipes/:id" element={<RecipeDetailPage />} />
            <Route path="recipes/new" element={<NewRecipePage />} />
            <Route path="recipes/:id/edit" element={<EditRecipePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/new" element={<NewProductPage />} />
            <Route path="products/:id/edit" element={<EditProductPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="customers/new" element={<CustomerFormPage />} />
            <Route path="customers/:id/edit" element={<CustomerFormPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/new" element={<OrderFormPage />} />
            <Route path="orders/:id/edit" element={<OrderFormPage />} />
            <Route path="orders/:id" element={<OrderDetailPage />} />
            <Route path="production" element={<ProductionPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

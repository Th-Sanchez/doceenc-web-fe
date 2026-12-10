import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { AppRoutes } from "@/app/AppRoutes";
import { createQueryClient } from "@/app/queryClient";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Toaster } from "@/components/Toaster";
import "./index.css";

const queryClient = createQueryClient();

// Reload once when a deploy invalidates a lazy-loaded JS chunk on an already-open tab.
const CHUNK_RELOADED_KEY = "doceenc:chunk-reloaded";

window.addEventListener("vite:preloadError", (event) => {
  try {
    if (sessionStorage.getItem(CHUNK_RELOADED_KEY)) return;
    sessionStorage.setItem(CHUNK_RELOADED_KEY, "1");
  } catch {
    // storage unavailable
  }
  event.preventDefault();
  window.location.reload();
});

try {
  sessionStorage.removeItem(CHUNK_RELOADED_KEY);
} catch {
  // storage unavailable
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <Toaster />
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);

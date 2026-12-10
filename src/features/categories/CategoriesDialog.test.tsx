import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { createQueryClient } from "@/app/queryClient";
import { messages } from "@/i18n/messages";
import { API, mockSession, USER_EMAIL } from "@/test/api";
import { server } from "@/test/server";
import { CategoriesDialog } from "./CategoriesDialog";

const t = messages.categoriesDialog;

describe("CategoriesDialog", () => {
  it("renders ingredient copy for INGREDIENT type and recipe copy for RECIPE type", async () => {
    mockSession(USER_EMAIL);
    server.use(
      http.get(`${API}/api/v1/categories`, ({ request }) => {
        const type = new URL(request.url).searchParams.get("type");
        if (type === "RECIPE") {
          return HttpResponse.json([{ id: "cat-r1", name: "Bolos", type: "RECIPE" }]);
        }
        return HttpResponse.json([{ id: "cat-i1", name: "Laticínios", type: "INGREDIENT" }]);
      }),
    );

    const queryClient = createQueryClient();
    queryClient.setDefaultOptions({ queries: { retry: false } });
    const user = userEvent.setup();
    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <CategoriesDialog open onOpenChange={vi.fn()} type="INGREDIENT" />
      </QueryClientProvider>,
    );

    expect(await screen.findByText(t.byType.INGREDIENT.title)).toBeInTheDocument();
    expect(screen.getByText(t.byType.INGREDIENT.description)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(t.byType.INGREDIENT.newPlaceholder)).toBeInTheDocument();
    expect(await screen.findByText("Laticínios")).toBeInTheDocument();

    rerender(
      <QueryClientProvider client={queryClient}>
        <CategoriesDialog open onOpenChange={vi.fn()} type="RECIPE" />
      </QueryClientProvider>,
    );

    expect(await screen.findByText(t.byType.RECIPE.title)).toBeInTheDocument();
    expect(screen.getByText(t.byType.RECIPE.description)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(t.byType.RECIPE.newPlaceholder)).toBeInTheDocument();
    expect(await screen.findByText("Bolos")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t.rename("Bolos") }));
    const renameInput = await screen.findByLabelText(t.renameField("Bolos"));
    await waitFor(() => expect(renameInput).toHaveAttribute("maxLength", "80"));
  });
});

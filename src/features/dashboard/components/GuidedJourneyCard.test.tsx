import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/messages";
import { API, mockSession, USER_EMAIL } from "@/test/api";
import { dashboardFixture, mockDashboard } from "@/test/dashboard";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";

const t = messages.dashboard.journey;

describe("GuidedJourneyCard", () => {
  it("highlights the next incomplete step in the 4-step studio flow", async () => {
    mockSession(USER_EMAIL);
    mockDashboard(dashboardFixture());
    server.use(
      http.get(`${API}/api/v1/ingredients`, () => HttpResponse.json([{ id: "i1", active: true }])),
      http.get(`${API}/api/v1/recipes`, () => HttpResponse.json([{ id: "r1", active: true }])),
      http.get(`${API}/api/v1/products`, () => HttpResponse.json([])),
    );

    renderApp("/");

    expect(await screen.findByRole("heading", { name: t.title })).toBeInTheDocument();
    expect(screen.getByText(t.progress(2, 4))).toBeInTheDocument();
    expect(screen.getByText(t.nextBadge)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t.steps.productsAction })).toHaveAttribute("href", "/products/new");
  });

  it("collapses to a compact completion pill when all 4 steps are done and lets the user expand it", async () => {
    mockSession(USER_EMAIL);
    mockDashboard(
      dashboardFixture({
        month: { from: "2026-12-01", to: "2026-12-31", soldAmount: 350, receivedAmount: 350 },
      }),
    );
    server.use(
      http.get(`${API}/api/v1/ingredients`, () => HttpResponse.json([{ id: "i1", active: true }])),
      http.get(`${API}/api/v1/recipes`, () => HttpResponse.json([{ id: "r1", active: true }])),
      http.get(`${API}/api/v1/products`, () => HttpResponse.json([{ id: "p1", active: true }])),
    );

    const user = userEvent.setup();
    renderApp("/");

    expect(await screen.findByText(t.completedPill)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: t.title })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t.show }));
    expect(await screen.findByRole("heading", { name: t.title })).toBeInTheDocument();
    expect(screen.getByText(t.progress(4, 4))).toBeInTheDocument();
  });
});

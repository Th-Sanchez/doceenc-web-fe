import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/messages";
import { API, mockSession, problem, USER_EMAIL } from "@/test/api";
import { renderApp } from "@/test/render";
import { mockSettings, mockSettingsUpdate, settingsFixture } from "@/test/settings";
import { server } from "@/test/server";

const t = messages.settings;

const retailInput = () => screen.getByLabelText(t.retail, { exact: false });
const wholesaleInput = () => screen.getByLabelText(t.wholesale, { exact: false });
const laborRateInput = () => screen.getByLabelText(t.hourlyLaborRate, { exact: false });

describe("settings page", () => {
  it("shows the current targets and hourly labor rate and keeps save disabled until something changes", async () => {
    mockSession(USER_EMAIL);
    mockSettings(settingsFixture({ targetMarginRetail: 50, targetMarginWholesale: 35.5, hourlyLaborRate: 20 }));
    renderApp("/settings");

    await screen.findByLabelText(t.retail, { exact: false });
    expect(retailInput()).toHaveValue("50");
    expect(wholesaleInput()).toHaveValue("35,5");
    expect(laborRateInput()).toHaveValue("20,00");
    expect(screen.getByRole("button", { name: t.save })).toBeDisabled();
  });

  it("saves targets and hourly labor rate as numbers and confirms", async () => {
    mockSession(USER_EMAIL);
    mockSettings();
    const calls = mockSettingsUpdate();
    const user = userEvent.setup();
    renderApp("/settings");

    await screen.findByLabelText(t.retail, { exact: false });
    await user.clear(retailInput());
    await user.type(retailInput(), "42,5");
    await user.clear(laborRateInput());
    await user.type(laborRateInput(), "20,00");
    await user.click(screen.getByRole("button", { name: t.save }));

    expect(await screen.findByText(t.saved)).toBeInTheDocument();
    expect(calls).toEqual([{ targetMarginRetail: 42.5, targetMarginWholesale: 35, hourlyLaborRate: 20 }]);
    // the saved values are the new baseline: nothing left to save
    expect(screen.getByRole("button", { name: t.save })).toBeDisabled();
  });

  it("hides the confirmation as soon as the person edits again", async () => {
    mockSession(USER_EMAIL);
    mockSettings();
    mockSettingsUpdate();
    const user = userEvent.setup();
    renderApp("/settings");

    await screen.findByLabelText(t.retail, { exact: false });
    await user.clear(retailInput());
    await user.type(retailInput(), "40");
    await user.click(screen.getByRole("button", { name: t.save }));
    await screen.findByText(t.saved);

    await user.clear(wholesaleInput());
    await user.type(wholesaleInput(), "30");

    expect(screen.queryByText(t.saved)).not.toBeInTheDocument();
  });

  it("validates before sending: out of range, too many decimals and blank", async () => {
    mockSession(USER_EMAIL);
    mockSettings();
    const calls = mockSettingsUpdate();
    const user = userEvent.setup();
    renderApp("/settings");

    await screen.findByLabelText(t.retail, { exact: false });
    await user.clear(retailInput());
    await user.type(retailInput(), "100");
    await user.click(screen.getByRole("button", { name: t.save }));
    expect(await screen.findByText(t.validation.marginRange)).toBeInTheDocument();

    await user.clear(retailInput());
    await user.type(retailInput(), "50,123");
    await user.click(screen.getByRole("button", { name: t.save }));
    expect(await screen.findByText(messages.validation.decimals(2))).toBeInTheDocument();

    await user.clear(retailInput());
    await user.click(screen.getByRole("button", { name: t.save }));
    expect(await screen.findByText(messages.validation.required)).toBeInTheDocument();

    expect(calls).toEqual([]);
  });

  it("shows the server's error when saving fails", async () => {
    mockSession(USER_EMAIL);
    mockSettings();
    server.use(http.put(`${API}/api/v1/settings`, () => problem(500, "INTERNAL_ERROR")));
    const user = userEvent.setup();
    renderApp("/settings");

    await screen.findByLabelText(t.retail, { exact: false });
    await user.clear(retailInput());
    await user.type(retailInput(), "40");
    await user.click(screen.getByRole("button", { name: t.save }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Algo deu errado do nosso lado.");
    expect(screen.queryByText(t.saved)).not.toBeInTheDocument();
  });

  it("shows an error with a retry button when the settings fail to load", async () => {
    mockSession(USER_EMAIL);
    server.use(http.get(`${API}/api/v1/settings`, () => problem(500, "INTERNAL_ERROR")));
    const user = userEvent.setup();
    renderApp("/settings");

    expect(await screen.findByRole("alert")).toHaveTextContent(t.loadError);

    mockSettings();
    await user.click(screen.getByRole("button", { name: t.retry }));
    await waitFor(() => expect(retailInput()).toHaveValue("50"));
  });

  it("changes the user password and resets the form on success", async () => {
    mockSession(USER_EMAIL);
    mockSettings();
    const calls: unknown[] = [];
    server.use(
      http.post(`${API}/api/v1/auth/password`, async ({ request }) => {
        calls.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const user = userEvent.setup();
    renderApp("/settings");

    await screen.findByLabelText(t.password.current, { exact: false });
    await user.type(screen.getByLabelText(/^Senha atual/i), "current-password-123");
    await user.type(screen.getByLabelText(/^Nova senha/i), "new-strong-password-123");
    await user.type(screen.getByLabelText(/^Confirmar nova senha/i), "new-strong-password-123");
    await user.click(screen.getByRole("button", { name: t.password.submit }));

    await waitFor(() => expect(calls).toEqual([{ currentPassword: "current-password-123", newPassword: "new-strong-password-123" }]));
    await waitFor(() => expect(screen.getByLabelText(/^Senha atual/i)).toHaveValue(""));
  });

  it("validates password confirmation and shows wrong current password error", async () => {
    mockSession(USER_EMAIL);
    mockSettings();
    server.use(http.post(`${API}/api/v1/auth/password`, () => problem(401, "INVALID_CREDENTIALS")));
    const user = userEvent.setup();
    renderApp("/settings");

    await screen.findByLabelText(/^Senha atual/i);
    await user.type(screen.getByLabelText(/^Senha atual/i), "wrong-password-123");
    await user.type(screen.getByLabelText(/^Nova senha/i), "new-strong-password-123");
    await user.type(screen.getByLabelText(/^Confirmar nova senha/i), "different-password-123");
    await user.click(screen.getByRole("button", { name: t.password.submit }));
    expect(await screen.findByText(t.password.mismatch)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Confirmar nova senha/i));
    await user.type(screen.getByLabelText(/^Confirmar nova senha/i), "new-strong-password-123");
    await user.click(screen.getByRole("button", { name: t.password.submit }));
    expect(await screen.findByText(t.password.wrongCurrent)).toBeInTheDocument();
  });
});
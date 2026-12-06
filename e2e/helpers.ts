import { expect, type Page } from "@playwright/test";

export const E2E_EMAIL = process.env.E2E_USER_EMAIL ?? "e2e@doceencanto.local";
export const E2E_PASSWORD = process.env.E2E_USER_PASSWORD ?? "DoceEncantoE2E!2026";

export function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function login(page: Page, email = E2E_EMAIL, password = E2E_PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("E-mail de acesso").fill(email);
  await page.getByLabel("Sua senha secreta").fill(password);
  await page.getByRole("button", { name: "Entrar na Confeitaria" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Bem-vinda!" })).toBeVisible();
}

import { expect, test } from "@playwright/test";
import { E2E_EMAIL, E2E_PASSWORD, login } from "./helpers";

test.describe("autenticação e proteção de rotas", () => {
  test("redireciona para /login, rejeita senha inválida, autentica, persiste no reload e faz logout", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel("E-mail de acesso").fill(E2E_EMAIL);
    await page.getByLabel("Sua senha secreta").fill("SenhaErrada123!");
    await page.getByRole("button", { name: "Entrar na Confeitaria" }).click();
    await expect(page.getByRole("alert")).toContainText("E-mail ou senha inválidos.");

    await login(page, E2E_EMAIL, E2E_PASSWORD);

    // Session cookie persists across hard reload
    await page.reload();
    await expect(page.getByRole("heading", { name: "Bem-vinda!" })).toBeVisible();

    // Logout from desktop sidebar returns to /login
    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});

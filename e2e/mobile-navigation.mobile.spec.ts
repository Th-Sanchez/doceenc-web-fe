import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("experiência mobile — 4 pilares e botão central +", () => {
  test("exibe os 4 pilares sem rolagem horizontal e abre o QuickCreateSheet guiado", async ({ page }) => {
    await login(page);

    const nav = page.getByRole("navigation", { name: "Principal" });
    await expect(nav).toBeVisible();

    // Ensure the mobile bottom bar fits inside 390px with zero horizontal scroll overflow
    const overflow = await nav.evaluate((el) => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

    // Verify all 4 pillars + central elevated "+" button
    await expect(nav.getByRole("link", { name: "Hoje" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Pedidos" })).toBeVisible();
    await expect(nav.getByRole("button", { name: "Criar novo" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Cozinha" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Financeiro" })).toBeVisible();

    // Navigate to Cozinha and verify 1 -> 2 -> 3 chain
    await nav.getByRole("link", { name: "Cozinha" }).click();
    await expect(page).toHaveURL(/\/products$/);
    const chain = page.getByRole("navigation", { name: "Fluxo de precificação da cozinha" });
    await expect(chain).toBeVisible();
    await chain.getByRole("link", { name: /Insumos/ }).click();
    await expect(page).toHaveURL(/\/ingredients$/);

    // Navigate to Financeiro and toggle between Resumo and Configurações
    await nav.getByRole("link", { name: "Financeiro" }).click();
    await expect(page).toHaveURL(/\/reports$/);
    await page.getByRole("navigation", { name: "Financeiro" }).getByRole("link", { name: "Configurações" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.getByRole("heading", { name: "Configurações" })).toBeVisible();

    // Open elevated "+" QuickCreateSheet and follow hero CTA to /orders/new
    await nav.getByRole("button", { name: "Criar novo" }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.getByRole("heading", { name: "Criar novo" })).toBeVisible();
    await expect(sheet.getByRole("link", { name: /Novo insumo/ })).toBeVisible();
    await expect(sheet.getByRole("link", { name: /Nova receita/ })).toBeVisible();
    await expect(sheet.getByRole("link", { name: /Novo produto/ })).toBeVisible();
    await expect(sheet.getByRole("link", { name: /Novo cliente/ })).toBeVisible();

    await sheet.getByRole("link", { name: /Novo pedido/ }).click();
    await expect(page).toHaveURL(/\/orders\/new$/);

    // Form screens hide the mobile bottom navigation bar and show a back button
    await expect(page.getByRole("navigation", { name: "Principal" })).toBeHidden();
    await expect(page.getByRole("link", { name: "Voltar" })).toBeVisible();
  });
});

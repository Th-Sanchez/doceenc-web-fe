import { expect, test } from "@playwright/test";
import { login, todayIso } from "./helpers";

test.describe("fluxo completo do ateliê (Insumo -> Receita -> Produto -> Pedido -> Produção -> Relatórios)", () => {
  test("percorre os 4 pilares de ponta a ponta contra o backend real", async ({ page }) => {
    const runId = Date.now().toString().slice(-6);
    const ingredientCategory = `Laticínios E2E ${runId}`;
    const recipeCategory = `Doces E2E ${runId}`;
    const ingredientName = `Leite Condensado E2E ${runId}`;
    const recipeName = `Brigadeiro E2E ${runId}`;
    const productName = `Caixa Brigadeiro E2E ${runId}`;
    const customerName = `Cliente E2E ${runId}`;
    const today = todayIso();

    await login(page);

    // ------------------------------------------------------------------
    // 1. COZINHA — Passo 1: Cadastrar categoria e insumo
    // ------------------------------------------------------------------
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: /Cozinha/ }).click();
    await expect(page).toHaveURL(/\/products$/);

    const kitchenChain = page.getByRole("navigation", { name: "Fluxo de precificação da cozinha" });
    await kitchenChain.getByRole("link", { name: /Insumos/ }).click();
    await expect(page).toHaveURL(/\/ingredients$/);

    await page.getByRole("link", { name: "Novo Insumo" }).first().click();
    await expect(page).toHaveURL(/\/ingredients\/new$/);

    await page.getByRole("button", { name: "Gerenciar categorias" }).click();
    const catDialog = page.getByRole("dialog");
    await catDialog.getByLabel("Nova categoria").fill(ingredientCategory);
    await catDialog.getByRole("button", { name: "Adicionar" }).click();
    await expect(catDialog.getByText(ingredientCategory)).toBeVisible();
    await catDialog.getByRole("button", { name: "Fechar" }).first().click();

    await page.getByLabel("Nome do insumo").fill(ingredientName);
    await page.getByLabel("Marca / Fornecedor").fill("Moça E2E");
    await page.getByLabel("Categoria").selectOption({ label: ingredientCategory });
    await page.getByLabel("Preço pago na embalagem").fill("8,50");
    await page.getByLabel("Quantidade na embalagem").fill("395");
    await page.getByRole("button", { name: "Salvar insumo" }).click();

    await expect(page).toHaveURL(/\/ingredients$/);
    await page.getByLabel("Buscar insumos").fill(ingredientName);
    await expect(page.getByText(ingredientName)).toBeVisible();

    // ------------------------------------------------------------------
    // 2. COZINHA — Passo 2: Montar receita usando o insumo cadastrado
    // ------------------------------------------------------------------
    await page
      .getByRole("navigation", { name: "Fluxo de precificação da cozinha" })
      .getByRole("link", { name: /Receitas/ })
      .click();
    await expect(page).toHaveURL(/\/recipes$/);

    await page.getByRole("link", { name: "Nova Receita" }).first().click();
    await expect(page).toHaveURL(/\/recipes\/new$/);

    await page.getByRole("button", { name: "Gerenciar categorias" }).click();
    const recipeCatDialog = page.getByRole("dialog");
    await recipeCatDialog.getByLabel("Nova categoria").fill(recipeCategory);
    await recipeCatDialog.getByRole("button", { name: "Adicionar" }).click();
    await expect(recipeCatDialog.getByText(recipeCategory)).toBeVisible();
    await recipeCatDialog.getByRole("button", { name: "Fechar" }).first().click();

    await page.getByLabel("Nome da receita").fill(recipeName);
    await page.getByLabel("Categoria").selectOption({ label: recipeCategory });
    await page.getByLabel("Rendimento da fornada").fill("30");
    await page.getByLabel("Tempo de preparo").fill("40");

    await page.getByRole("button", { name: "Adicionar insumo" }).click();
    const pickerDialog = page.getByRole("dialog");
    await pickerDialog.getByLabel("Buscar insumo").fill(ingredientName);
    await pickerDialog.getByRole("button", { name: new RegExp(ingredientName) }).click();
    await page.getByLabel(`Quantidade de ${ingredientName}`).fill("395");

    // Wait for live cost calculation from backend simulation
    await expect(page.getByRole("region", { name: "Resumo dos custos" }).getByText(/R\$\s*8,50/).first()).toBeVisible();
    await page.getByRole("button", { name: "Salvar Ficha Técnica" }).click();

    await expect(page).toHaveURL(/\/recipes\/(?!new$)[^/]+$/);
    await expect(page.getByRole("heading", { name: recipeName })).toBeVisible();

    // ------------------------------------------------------------------
    // 3. COZINHA — Passo 3: Precificar produto ligado à receita
    // ------------------------------------------------------------------
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: /Cozinha/ }).click();
    await expect(page).toHaveURL(/\/products$/);

    await page.getByRole("link", { name: "Novo produto" }).first().click();
    await expect(page).toHaveURL(/\/products\/new$/);

    await page.getByLabel("Nome do produto").fill(productName);
    await page.getByLabel("Receita base").selectOption({ label: recipeName });
    await page.getByLabel("Quantidade da receita por unidade vendida").fill("6");

    const retailPanel = page.getByRole("region", { name: "Preço varejo" });
    await retailPanel.getByLabel("Preço de venda").fill("15,00");

    // Wait for live margin preview from backend simulation
    await expect(retailPanel.getByText("Na meta")).toBeVisible();
    await page.getByRole("button", { name: "Salvar produto" }).click();

    await expect(page).toHaveURL(/\/products$/);
    await page.getByLabel("Buscar produto").fill(productName);
    await expect(page.getByText(productName)).toBeVisible();

    // ------------------------------------------------------------------
    // 4. PEDIDOS — Cliente + Novo pedido (com taxa e desconto) + Confirmação
    // ------------------------------------------------------------------
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: /Pedidos/ }).click();
    await expect(page).toHaveURL(/\/orders$/);

    await page.getByRole("navigation", { name: "Pedidos" }).getByRole("link", { name: "Clientes" }).click();
    await expect(page).toHaveURL(/\/customers$/);

    await page.getByRole("link", { name: "Novo cliente" }).first().click();
    await expect(page).toHaveURL(/\/customers\/new$/);

    await page.getByRole("radiogroup", { name: "Tipo de cliente" }).getByText("Varejo", { exact: true }).click();
    await page.getByLabel("Nome do cliente").fill(customerName);
    await page.getByLabel("Telefone").fill("11988887777");
    await page.getByLabel("Endereço").fill("Rua das Flores, 123 - Centro");
    await page.getByRole("button", { name: "Salvar cliente" }).click();

    await expect(page).toHaveURL(/\/customers$/);
    await page.getByLabel("Buscar clientes").fill(customerName);
    await expect(page.getByText(customerName).first()).toBeVisible();

    // Create new order via sidebar hero CTA
    await page.getByRole("button", { name: "Novo pedido" }).first().click();
    await expect(page).toHaveURL(/\/orders\/new$/);
    await expect(page.getByRole("heading", { name: "Novo pedido" })).toBeVisible();

    await page.getByLabel("Cliente", { exact: true }).selectOption({ label: customerName });
    await page.getByRole("radiogroup", { name: "Tipo de atendimento" }).getByText("Entrega", { exact: true }).click();
    await expect(page.getByLabel("Endereço de entrega")).toHaveValue("Rua das Flores, 123 - Centro");
    await page.getByLabel("Data de entrega ou retirada").fill(today);
    await page.getByLabel("Taxa de entrega").fill("10,00");
    await page.getByLabel("Desconto").fill("5,00");

    await page.getByLabel("Selecione um produto").selectOption({ label: productName });
    await page.getByRole("button", { name: "Adicionar produto" }).click();
    await page.getByLabel(`Quantidade: ${productName}`).fill("4");

    // 4 * 15,00 = 60,00 + 10,00 - 5,00 = 65,00
    await expect(page.getByText(/R\$\s*65,00/).first()).toBeVisible();
    await page.getByRole("button", { name: "Salvar pedido" }).click();

    await expect(page).toHaveURL(/\/orders\/(?!new$)[^/]+$/);
    const orderUrl = page.url();
    await expect(page.getByText(customerName).first()).toBeVisible();

    // Confirm order with initial Pix payment of R$ 25,00 (leaving R$ 40,00 balance)
    await page.getByRole("button", { name: "Confirmar pedido" }).click();
    const confirmDialog = page.getByRole("dialog");
    await confirmDialog.getByLabel("Registrar pagamento inicial").check();
    await confirmDialog.getByLabel("Valor do pagamento").fill("25,00");
    await confirmDialog.getByRole("button", { name: "Confirmar pedido" }).click();

    await expect(confirmDialog).toBeHidden();
    await expect(page.getByText(/R\$\s*40,00/).first()).toBeVisible();

    // ------------------------------------------------------------------
    // 5. PRODUÇÃO — Verificar fornadas e lista de compras do pedido confirmado
    // ------------------------------------------------------------------
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: /Pedidos/ }).click();
    await page.getByRole("navigation", { name: "Pedidos" }).getByRole("link", { name: "Produção" }).click();
    await expect(page).toHaveURL(/\/production$/);

    await page.getByRole("button", { name: "Hoje", exact: true }).click();
    await expect(page.getByText(recipeName).first()).toBeVisible();
    await expect(page.getByText(productName).first()).toBeVisible();

    await page.getByRole("tab", { name: /Lista de compras/ }).click();
    const shoppingCheckbox = page.getByRole("checkbox", { name: ingredientName });
    await expect(shoppingCheckbox).toBeVisible();
    await shoppingCheckbox.click();
    await expect(shoppingCheckbox).toHaveAttribute("aria-checked", "true");

    // ------------------------------------------------------------------
    // 6. QUITAR, ENTREGAR E VALIDAR RELATÓRIOS + JORNADA 4/4 NA HOME
    // ------------------------------------------------------------------
    await page.goto(orderUrl);
    await page.getByRole("button", { name: "Registrar pagamento" }).click();
    const paymentDialog = page.getByRole("dialog");
    await paymentDialog.getByRole("button", { name: /Quitar saldo/ }).click();
    await paymentDialog.getByRole("button", { name: "Registrar pagamento" }).click();
    await expect(paymentDialog).toBeHidden();
    await expect(page.getByText(/R\$\s*0,00/).first()).toBeVisible();

    await page.getByRole("button", { name: "Marcar como entregue" }).click();
    const deliverDialog = page.getByRole("dialog");
    await deliverDialog.getByRole("button", { name: "Confirmar entrega" }).click();
    await expect(deliverDialog).toBeHidden();

    // Financial Reports reflect the delivered & paid order
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: /Financeiro/ }).click();
    await expect(page).toHaveURL(/\/reports$/);
    await expect(page.getByText(productName).first()).toBeVisible();
    await expect(page.getByText(customerName).first()).toBeVisible();

    // Home ("Hoje") reflects completed 4/4 studio journey pill
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: /^Hoje/ }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("Guia do ateliê concluído (4/4)")).toBeVisible();
  });
});

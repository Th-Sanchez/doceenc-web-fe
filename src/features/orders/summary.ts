import type { Order } from "@/api/types";
import { messages } from "@/i18n/messages";
import { formatDate, formatMoney } from "@/lib/format";

const t = messages.orders;

/** Formats an order into a concise WhatsApp-ready summary for sending to the customer. */
export function buildOrderWhatsAppSummary(order: Order): string {
  const heading =
    order.status === "PENDING"
      ? `*Orçamento #${order.orderNumber} — ${messages.login.brand}*`
      : `*Pedido #${order.orderNumber} — ${messages.login.brand}*`;

  const lines: string[] = [heading, `Cliente: ${order.customer.name}`];

  const fulfillment = t.fulfillment[order.fulfillmentType];
  if (order.deliveryDate) {
    lines.push(`${fulfillment}: ${formatDate(order.deliveryDate)}`);
  } else {
    lines.push(`Atendimento: ${fulfillment}`);
  }

  if (order.fulfillmentType === "DELIVERY" && order.deliveryAddress) {
    lines.push(`Endereço: ${order.deliveryAddress}`);
  }

  lines.push("", "*Itens:*");
  for (const item of order.items) {
    const subtotalText = item.subtotal === null ? "—" : formatMoney(item.subtotal);
    lines.push(`- ${item.quantity}× ${item.productName} (${subtotalText})`);
  }

  lines.push("");
  if (order.deliveryFee > 0 || order.discount > 0) {
    lines.push(`${t.detail.subtotal}: ${formatMoney(order.subtotalAmount)}`);
  }
  if (order.deliveryFee > 0) {
    lines.push(`${t.detail.deliveryFee}: ${formatMoney(order.deliveryFee)}`);
  }
  if (order.discount > 0) {
    lines.push(`${t.detail.discount}: −${formatMoney(order.discount)}`);
  }

  const totalText = order.totalAmount === null ? "—" : formatMoney(order.totalAmount);
  lines.push(`*${t.detail.total}: ${totalText}*`);

  if (order.status === "CONFIRMED" || order.status === "DELIVERED") {
    const paid = order.paidAmount ?? 0;
    const balance = order.balance ?? 0;
    if (paid > 0) {
      lines.push(`${t.detail.paid}: ${formatMoney(paid)}`);
    }
    if (balance > 0) {
      lines.push(`${t.detail.balance}: ${formatMoney(balance)}`);
    } else if (paid > 0) {
      lines.push(`Pagamento: ${t.detail.paidOff}`);
    }
  }

  if (order.notes) {
    lines.push("", `${t.detail.notes}: ${order.notes}`);
  }

  return lines.join("\n").trim();
}

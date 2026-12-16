import type { CartItem, Sale, State } from "./store";

export function cents(value: number) {
  // Correct floating-point noise around half-cent boundaries.
  const scaled = value * 100;
  const rounded = Math.round(scaled + Math.min(1e-7, Math.abs(scaled) * Number.EPSILON * 2));
  return Number.isSafeInteger(rounded) ? rounded : NaN;
}

export function parseDecimal(input: string) {
  return /^\d+(?:[.,]\d+)?$/.test(input.trim()) ? Number(input.replace(",", ".")) : NaN;
}

export function totals(cart: CartItem[], discount: number) {
  const raw = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  return { subtotal: cents(raw) / 100, total: cents(raw * (100 - discount) / 100) / 100 };
}

export function validCart(state: State, items: CartItem[], restore = false) {
  const seen = new Set<string>();
  return items.length > 0 && items.every(({ product, quantity }) => {
    if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(product.price) ||
        product.price < 0 || seen.has(product.id)) return false;
    seen.add(product.id);
    if (product.id.startsWith("manual-")) return true;
    const matches = state.products.filter(p => p.id === product.id);
    return matches.length === 1 && Number.isFinite(matches[0].stock) &&
      (restore || matches[0].stock + 1e-10 >= quantity);
  });
}

// A payment is recorded against a customer, never against a specific invoice.
export function cancellationBlock(state: State, sale: Sale): string | undefined {
  if (sale.status !== "completed" || state.sales.filter(s => s.id === sale.id).length !== 1 ||
      !validCart(state, sale.items, true)) return "Verkauf oder Lagerzuordnung unklar.";
  if (sale.paymentMethod !== "Offen" && sale.paymentMethod !== "Schulden") {
    if (sale.debtorId || sale.debtAmount) return "Forderungszuordnung unklar.";
    return;
  }
  const matches = state.debtors.filter(d => d.id === sale.debtorId);
  const d = matches[0];
  if (matches.length !== 1 || !d.items || !d.payments) return "Kundenkonto unklar.";
  if (d.payments.some(p => p.status !== "cancelled")) return "Offene Zuordnung der Zahlungen. Bitte den Zahlungsverlauf beim Kunden prüfen.";
  const linked = d.items.filter(i => i.saleId === sale.id);
  const amount = cents(sale.debtAmount ?? sale.total);
  if (amount + cents(sale.barAmount ?? 0) !== cents(sale.total) ||
      cents(totals(sale.items, sale.discount ?? 0).total) !== cents(sale.total) ||
      !Number.isSafeInteger(amount) || amount <= 0 || !(amount <= cents(sale.total)) ||
      !(cents(d.balance) >= amount) || linked.length !== sale.items.length ||
      state.debtors.some(other => other !== d && other.items?.some(i => i.saleId === sale.id)) ||
      sale.items.some(({product, quantity}, index) => {
        const item = linked.find(i => i.id === `di_${sale.id}_${index}`);
        return !item || item.manual || item.paid !== false || item.quantity !== quantity ||
          cents(item.totalPrice) !== cents(product.price * quantity) || item.productName !== product.name || item.unitPrice !== product.price;
      })) return "Offene Posten nicht eindeutig zuordenbar.";
}

const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });
export function businessDay(date: Date) {
  return Number.isFinite(date.getTime()) ? berlin.format(date) : undefined;
}

export function closingTotals(sales: Sale[], now = new Date()) {
  const today = businessDay(now);
  const todaySales = sales.filter(s => s.status === "completed" &&
    businessDay(new Date(s.date)) === today);
  const sum = (method?: Sale["paymentMethod"]) => todaySales.reduce((n, s) =>
    !method || method === s.paymentMethod ? n + cents(s.total) : n, 0) / 100;
  return { todaySales, expectedCash: sum("Bar"), cardRevenue: sum("Karte"), totalRevenue: sum() };
}

export function validPayment(balance: number, amount: number) {
  return amount > 0 && cents(amount) / 100 === amount && cents(amount) <= cents(balance);
}

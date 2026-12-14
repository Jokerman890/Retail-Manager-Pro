import { test } from "node:test";
import assert from "node:assert/strict";
import { reducer, type State, type Product } from "./store";

const product: Product = { id: "p", name: "Test", price: 8, stock: 5, category: "Test", color: "", unit: "g" };
const fixture = (): State => ({
  products: [product], cart: [{ product, quantity: 1.25 }], sales: [], debtors: [],
  auditLog: [], withdrawals: [], dailyClosings: [],
  settings: { pin: "", isPinEnabled: false, autoLockMinutes: 0, checkDispenseLimit: false },
  isUnlocked: true, lastActive: "",
});

test("checkout associates the new debtor, sale, stock change and debt item", () => {
  const first = reducer(fixture(), { type: "CHECKOUT", paymentMethod: "Bar", saleId: "s_first" });
  const queued = reducer({ ...first, cart: [{ product, quantity: 1.25 }] }, { type: "ADD_DEBTOR", id: "d_new", name: "Testkunde" });
  const checkout = { type: "CHECKOUT", paymentMethod: "Schulden", saleId: "s_second", debtorId: "d_new" } as const;
  const second = reducer(queued, checkout);
  assert.deepEqual(second.sales.map(s => s.id), ["s_second", "s_first"]);
  assert.equal(second.products[0].stock, 2.5);
  assert.equal(second.debtors[0].balance, 10);
  assert.equal(second.debtors[0].items[0].saleId, "s_second");
  assert.equal(reducer(queued, { ...checkout, debtorId: "missing" }), queued);
  assert.equal(reducer({ ...second, cart: queued.cart }, checkout).products[0].stock, 2.5);
});

test("manual debt uses cents and can be removed only before an active payment", () => {
  const start = reducer(fixture(), { type: "ADD_DEBTOR", id: "d", name: "Testkunde" });
  const added = reducer(start, { type: "ADD_DEBT_ITEM", debtorId: "d", productName: "Dienstleistung", quantity: 1.25, unitPrice: 8 });
  assert.equal(added.debtors[0].balance, 10);
  const remove = { type: "REMOVE_DEBT_ITEM", debtorId: "d", itemId: added.debtors[0].items[0].id } as const;
  const paid = reducer(added, { type: "PAY_DEBT", debtorId: "d", amount: 1 });
  assert.equal(reducer(paid, remove), paid);
  const removed = reducer(added, remove);
  assert.equal(removed.debtors[0].balance, 0);
  assert.equal(removed.debtors[0].items.length, 0);
  assert.equal(removed.auditLog.at(-1)?.refId, remove.itemId);
});

test("daily closing creates an audit entry referencing the actual closing", () => {
  const closed = reducer(fixture(), { type: "ADD_DAILY_CLOSING", expectedCash: 10, actualCash: 9, difference: -1, totalRevenue: 10, salesCount: 1 });
  assert.equal(closed.auditLog[0].type, "DAILY_CLOSING");
  assert.equal(closed.auditLog[0].refId, closed.dailyClosings[0].id);
});

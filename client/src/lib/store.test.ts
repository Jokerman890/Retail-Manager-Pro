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
test("unbezahlten Schuldverkauf genau einmal stornieren", () => {
  const d = reducer(fixture(), {type:"ADD_DEBTOR", id:"d", name:"Test"});
  const s = reducer(d, {type:"CHECKOUT", paymentMethod:"Schulden", saleId:"s", debtorId:"d"});
  assert.equal(s.debtors[0].balance, 10);
  const c = reducer(s, {type:"CANCEL_SALE", saleId:"s"});
  assert.equal(c.sales[0].status, "cancelled");
  assert.equal(c.products[0].stock, 5);
  assert.equal(c.debtors[0].balance, 0);
  assert.deepEqual(reducer(c, {type:"CANCEL_SALE", saleId:"s"}), c);
});

import { cents, closingTotals, parseDecimal } from "./accounting";
import { insertUserSchema } from "../../../shared/schema";

function credit(discount = 0) {
  const d = reducer(fixture(), {type:"ADD_DEBTOR", id:"d", name:"Test"});
  return reducer(d, {type:"CHECKOUT", paymentMethod:"Schulden", saleId:"s", debtorId:"d", discount});
}
const cancel = { type: "CANCEL_SALE", saleId: "s" } as const;

test("discounted sale reversal preserves unrelated items and audit history", () => {
  const s = credit(10);
  assert.equal(s.sales[0].total, 9);
  assert.equal(s.debtors[0].balance, 9);
  const a = reducer(s,{type:"ADD_DEBT_ITEM",debtorId:"d",productName:"Extra",quantity:1,unitPrice:2.55});
  const b = reducer({...a,cart:fixture().cart},{type:"CHECKOUT",paymentMethod:"Offen",debtorId:"d",saleId:"t"});
  const c = reducer(b,cancel);
  assert.equal(c.debtors[0].balance,12.55);
  assert.deepEqual(c.debtors[0].items,b.debtors[0].items.slice(1));
  assert.equal(c.sales[0].status,"completed");
  assert.equal(c.auditLog.at(-1)?.refId,"s");
  assert.equal(c.auditLog.filter(x=>x.type==="CANCEL_SALE").length,1);
});

test("customer payments block reversal until payment is cancelled", () => {
  const s = credit();
  const paid = reducer(s,{type:"PAY_DEBT",debtorId:"d",amount:3});
  assert.equal(paid.debtors[0].balance,7);
  assert.equal(reducer(paid,cancel),paid);
  const action = {type:"CANCEL_PAYMENT",debtorId:"d",paymentId:paid.debtors[0].payments[0].id} as const;
  const restored = reducer(paid,action);
  assert.equal(restored.debtors[0].balance,10);
  assert.equal(restored.products,s.products);
  assert.equal(reducer(restored,action),restored);
  assert.equal(reducer(restored,cancel).debtors[0].balance,0);
});

test("invalid payments and missing customers cannot create audit records", () => {
  const s=credit();
  for (const amount of [0,-1,0.001,NaN,Infinity,10.01])
    assert.equal(reducer(s,{type:"PAY_DEBT",debtorId:"d",amount}),s);
  assert.equal(reducer(s,{type:"PAY_DEBT",debtorId:"unknown",amount:1}),s);
});

test("unknown, paid and ambiguous entries block the entire cancellation", () => {
  const s=credit(), d=s.debtors[0], i=d.items[0];
  for (const items of [[],[i,i],[{...i,saleId:undefined}],[{...i,paid:true}],[{...i,quantity:8}],[{...i,totalPrice:99}]]) {
    const old = {...s,debtors:[{...d,items}]};
    assert.equal(reducer(old,cancel),old);
  }
  assert.equal(reducer(s,{type:"REMOVE_DEBT_ITEM",debtorId:"d",itemId:i.id}),s);
  const missing = {...s,products:[]};
  assert.equal(reducer(missing,cancel),missing);
});

test("decimal comma and cent boundary use consistent rounding", () => {
  assert.equal(cents(parseDecimal("1,005")),101);
  assert.ok(Number.isNaN(parseDecimal("1,2.3")));
  const s = reducer(credit(),{type:"ADD_DEBT_ITEM",debtorId:"d",productName:"Test",quantity:1.005,unitPrice:1});
  assert.equal(s.debtors[0].balance,11.01);
});

test("overselling, invalid quantities and duplicates are atomic no-ops",()=>{
  for (const quantity of [6,-1,0,Infinity,NaN]) {
    const s = {...fixture(), cart:[{product,quantity}]};
    assert.equal(reducer(s,{type:"CHECKOUT",paymentMethod:"Bar"}),s);
  }
  const s=credit();
  assert.equal(reducer(s,{type:"CHECKOUT",paymentMethod:"Karte"}),s);
  assert.equal(reducer(s,{type:"ADD_DEBTOR",id:"d",name:"Duplicate"}),s);
});

for (const paymentMethod of ["Bar","Karte"] as const) {
  test(paymentMethod+" reversal removes only completed turnover once",()=>{
    const s=reducer(fixture(),{type:"CHECKOUT",paymentMethod,saleId:"s"});
    const c=reducer(s,cancel);
    assert.equal(c.products[0].stock,5);
    assert.equal(closingTotals(c.sales).totalRevenue,0);
    assert.equal(reducer(c,cancel),c);
  });
}

test("Berlin closing at winter and summer midnight leaves historical invoices intact",()=>{
  for (const midnight of ["2026-01-15T23:00:00Z","2026-07-15T22:00:00Z"]) {
    const at=new Date(midnight);
    const sale={...credit().sales[0],date:midnight};
    const sales=[{...sale,paymentMethod:"Bar" as const,total:8},
      {...sale,paymentMethod:"Karte" as const,total:9},
      {...sale,paymentMethod:"Rechnung" as const,date:new Date(+at-1).toISOString()}];
    const c=closingTotals(sales,at);
    assert.deepEqual([c.expectedCash,c.cardRevenue,c.totalRevenue,c.todaySales.length],[8,9,17,2]);
    assert.equal(closingTotals(sales,new Date(+at-1)).cardRevenue,0);
    assert.equal(sales[2].paymentMethod,"Rechnung");
  }
});

test("Zod 4 preserves the insert schema without database access",()=>{
  assert.equal(insertUserSchema.safeParse({username:"fixture",password:"sample"}).success,true);
  assert.equal(insertUserSchema.safeParse({username:"fixture"}).success,false);
});

test("linked balances cannot be erased by deleting a customer", () => {
  const s = credit();
  assert.equal(reducer(s, {type:"DELETE_DEBTOR",id:"d"}),s);
});

test("reversal of a basket restores every SKU and no other account", () => {
  const first=reducer(fixture(),{type:"ADD_DEBTOR",id:"a",name:"A"});
  const second=reducer(first,{type:"ADD_DEBTOR",id:"b",name:"B"});
  const other={...product,id:"p2",price:2};
  const basket={...second,products:[product,other],cart:[...first.cart,{product:other,quantity:2}]};
  const sale=reducer(basket,{type:"CHECKOUT",paymentMethod:"Offen",debtorId:"b",saleId:"s"});
  assert.equal(sale.debtors[1].balance,14);
  const c=reducer(sale,cancel);
  assert.deepEqual(c.products,basket.products);
  assert.deepEqual(c.debtors,basket.debtors);
});

test("ambiguous payment or customer IDs block payment cancellation", () => {
  const s = reducer(credit(), {type:"PAY_DEBT", debtorId:"d", amount:3});
  const d = s.debtors[0], payment = d.payments[0];
  const action = {type:"CANCEL_PAYMENT",debtorId:"d",paymentId:payment.id} as const;
  for (const debtors of [[d,d],[{...d,payments:[payment,payment]}]]) {
    const invalid = {...s,debtors};
    assert.equal(reducer(invalid,action),invalid);
  }
});

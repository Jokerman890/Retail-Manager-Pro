import { cancellationBlock, cents as toCents, totals, validCart, validPayment } from "./accounting";
import React, { createContext, useContext, useReducer, ReactNode, useEffect } from "react";

export function newRecordId(prefix: "s" | "d" | "di" | "dp"): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return prefix + "_" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

export type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  color: string;
  image?: string;
  unit?: string; // e.g. "Stk", "kg", "g"
};

export type CartItem = {
  product: Product;
  quantity: number;
  customPrice?: number; // fallback for manual items
};

export type DebtItem = {
  id: string;
  date: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  paid: boolean;
  manual?: boolean;
  saleId?: string;
};

export type DebtPayment = {
  id: string;
  date: string;
  amount: number;
  status: "completed" | "cancelled";
};

export type Debtor = {
  id: string;
  name: string;
  phone?: string;
  balance: number;
  items: DebtItem[];
  payments: DebtPayment[];
};

export type Sale = {
  id: string;
  items: CartItem[];
  total: number;
  subtotal: number; // vor Rabatt
  discount: number; // Rabatt in Prozent (0-100)
  date: string;
  paymentMethod: "Bar" | "Rechnung" | "Schulden" | "Karte" | "Offen";
  barAmount?: number;
  debtAmount?: number;
  debtorId?: string;
  status: "completed" | "cancelled";
};

export type AuditType = "SALE" | "CANCEL_SALE" | "ADD_DEBT" | "PAY_DEBT" | "CANCEL_PAYMENT" | "ADD_PRODUCT" | "EDIT_PRODUCT" | "DELETE_PRODUCT" | "WITHDRAWAL" | "STOCK_CORRECTION" | "REMOVE_DEBT_ITEM" | "DAILY_CLOSING";

export type AuditEntry = {
  id: string;
  date: string;
  type: AuditType;
  refId: string;
  details: string;
};

export type Withdrawal = {
  id: string;
  date: string;
  productId: string;
  quantity: number;
  note: string;
};

export type Settings = {
  pin: string;
  isPinEnabled: boolean;
  autoLockMinutes: number;
  checkDispenseLimit: boolean;
};

export type DailyClosing = {
  id: string;
  date: string;
  expectedCash: number;
  actualCash: number;
  difference: number;
  cardRevenue?: number;
  totalRevenue: number;
  salesCount: number;
};

export type State = {
  products: Product[];
  cart: CartItem[];
  sales: Sale[];
  debtors: Debtor[];
  auditLog: AuditEntry[];
  withdrawals: Withdrawal[];
  dailyClosings: DailyClosing[];
  settings: Settings;
  isUnlocked: boolean;
  lastActive: string;
};

export type Action =
  | { type: "ADD_TO_CART"; product: Product; amount?: number }
  | { type: "REMOVE_FROM_CART"; productId: string; amount?: number }
  | { type: "SET_CART_QUANTITY"; productId: string; quantity: number }
  | { type: "CLEAR_CART" }
  | { type: "CHECKOUT"; paymentMethod: Sale["paymentMethod"]; saleId?: string; debtorId?: string; barAmount?: number; debtAmount?: number; discount?: number }
  | { type: "CANCEL_SALE"; saleId: string; reason?: string }
  | { type: "UPDATE_INVENTORY"; productId: string; newStock: number; reason?: string }
  | { type: "WITHDRAWAL"; productId: string; quantity: number; note: string }
  | { type: "ADD_DEBTOR"; id?: string; name: string; phone?: string }
  | { type: "ADD_DEBT_ITEM"; debtorId: string; productName: string; quantity: number; unitPrice: number }
  | { type: "REMOVE_DEBT_ITEM"; debtorId: string; itemId: string }
  | { type: "DELETE_DEBTOR"; id: string }
  | { type: "PAY_DEBT"; debtorId: string; amount: number }
  | { type: "CANCEL_PAYMENT"; debtorId: string; paymentId: string; reason?: string }
  | { type: "ADD_PRODUCT"; product: Omit<Product, "id"> }
  | { type: "UPDATE_PRODUCT"; id: string; product: Partial<Product> }
  | { type: "DELETE_PRODUCT"; id: string }
  | { type: "UPDATE_SETTINGS"; settings: Partial<Settings> }
  | { type: "UNLOCK"; pin: string }
  | { type: "LOCK" }
  | { type: "UPDATE_LAST_ACTIVE" }
  | { type: "ADD_DAILY_CLOSING"; expectedCash: number; actualCash: number; difference: number; cardRevenue?: number; totalRevenue: number; salesCount: number };

const initialState: State = {
  products: [
    // Sativa
    { id: "p1", name: "Amnesia Haze", price: 12.0, stock: 250, category: "Sativa", color: "bg-emerald-100 text-emerald-700", unit: "g" },
    { id: "p4", name: "Lemon Haze", price: 13.5, stock: 120, category: "Sativa", color: "bg-yellow-100 text-yellow-700", unit: "g" },
    { id: "s1", name: "Sour Diesel", price: 11.5, stock: 200, category: "Sativa", color: "bg-lime-100 text-lime-700", unit: "g" },
    { id: "s2", name: "Jack Herer", price: 12.5, stock: 150, category: "Sativa", color: "bg-green-100 text-green-700", unit: "g" },
    { id: "s3", name: "Silver Haze", price: 14.0, stock: 90, category: "Sativa", color: "bg-teal-100 text-teal-700", unit: "g" },
    { id: "s4", name: "Strawberry Cough", price: 13.0, stock: 110, category: "Sativa", color: "bg-red-100 text-red-700", unit: "g" },
    
    // Indica
    { id: "p2", name: "OG Kush", price: 10.5, stock: 150, category: "Indica", color: "bg-purple-100 text-purple-700", unit: "g" },
    { id: "i1", name: "Granddaddy Purple", price: 11.0, stock: 180, category: "Indica", color: "bg-fuchsia-100 text-fuchsia-700", unit: "g" },
    { id: "i2", name: "Northern Lights", price: 10.0, stock: 220, category: "Indica", color: "bg-blue-100 text-blue-700", unit: "g" },
    { id: "i3", name: "Hindu Kush", price: 9.5, stock: 160, category: "Indica", color: "bg-indigo-100 text-indigo-700", unit: "g" },
    { id: "i4", name: "Bubba Kush", price: 12.0, stock: 140, category: "Indica", color: "bg-violet-100 text-violet-700", unit: "g" },
    { id: "i5", name: "Purple Punch", price: 11.5, stock: 130, category: "Indica", color: "bg-pink-100 text-pink-700", unit: "g" },
    
    // Hybrid
    { id: "p3", name: "White Widow", price: 11.0, stock: 300, category: "Hybrid", color: "bg-amber-100 text-amber-700", unit: "g" },
    { id: "h1", name: "Girl Scout Cookies", price: 12.5, stock: 175, category: "Hybrid", color: "bg-orange-100 text-orange-700", unit: "g" },
    { id: "h2", name: "Blue Dream", price: 11.5, stock: 210, category: "Hybrid", color: "bg-cyan-100 text-cyan-700", unit: "g" },
    { id: "h3", name: "Pineapple Express", price: 13.0, stock: 145, category: "Hybrid", color: "bg-yellow-200 text-yellow-800", unit: "g" },
    { id: "h4", name: "Gelato", price: 14.5, stock: 85, category: "Hybrid", color: "bg-rose-100 text-rose-700", unit: "g" },
    { id: "h5", name: "Wedding Cake", price: 15.0, stock: 70, category: "Hybrid", color: "bg-stone-100 text-stone-700", unit: "g" },
    { id: "h6", name: "Gorilla Glue #4", price: 13.5, stock: 115, category: "Hybrid", color: "bg-amber-200 text-amber-800", unit: "g" },

    // Hasch / Extracts
    { id: "e1", name: "Afghan Hash", price: 8.5, stock: 500, category: "Hasch", color: "bg-stone-200 text-stone-800", unit: "g" },
    { id: "e2", name: "Moroccan Hash", price: 9.0, stock: 450, category: "Hasch", color: "bg-yellow-300 text-yellow-900", unit: "g" },
    { id: "e3", name: "Pollen", price: 10.0, stock: 200, category: "Hasch", color: "bg-orange-200 text-orange-800", unit: "g" },

    // Zubehör
    { id: "z1", name: "OCB Long Papers", price: 2.0, stock: 50, category: "Zubehör", color: "bg-gray-100 text-gray-700", unit: "Stk" },
    { id: "z2", name: "RAW Black Papers", price: 2.5, stock: 45, category: "Zubehör", color: "bg-slate-100 text-slate-700", unit: "Stk" },
    { id: "z3", name: "Aktivkohlefilter", price: 7.5, stock: 30, category: "Zubehör", color: "bg-zinc-100 text-zinc-700", unit: "Stk" },
    { id: "z4", name: "Grinder (Metall)", price: 15.0, stock: 15, category: "Zubehör", color: "bg-neutral-100 text-neutral-700", unit: "Stk" },
    { id: "z5", name: "Feuerzeug", price: 1.5, stock: 80, category: "Zubehör", color: "bg-red-100 text-red-700", unit: "Stk" },
  ],
  cart: [],
  sales: [],
  debtors: [],
  auditLog: [],
  withdrawals: [],
  dailyClosings: [],
  settings: {
    pin: "1234",
    isPinEnabled: false,
    autoLockMinutes: 5,
    checkDispenseLimit: true
  },
  isUnlocked: true,
  lastActive: new Date().toISOString()
};

function createAudit(type: AuditType, refId: string, details: string): AuditEntry {
  return {
    id: `al_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    date: new Date().toISOString(),
    type,
    refId,
    details
  };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TO_CART": {
      if (action.amount !== undefined && action.amount <= 0) return state; // Format check
      const existing = state.cart.find((item) => item.product.id === action.product.id);
      const amountToAdd = action.amount !== undefined ? action.amount : 1;
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.product.id === action.product.id
              ? { ...item, quantity: item.quantity + amountToAdd }
              : item
          ),
        };
      }
      return { ...state, cart: [...state.cart, { product: action.product, quantity: amountToAdd }] };
    }
    case "REMOVE_FROM_CART": {
      const existing = state.cart.find((item) => item.product.id === action.productId);
      const amountToRemove = action.amount !== undefined ? action.amount : 1;
      if (existing && existing.quantity > amountToRemove) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.product.id === action.productId
              ? { ...item, quantity: Math.max(0, item.quantity - amountToRemove) }
              : item
          ),
        };
      }
      return {
        ...state,
        cart: state.cart.filter((item) => item.product.id !== action.productId),
      };
    }
    case "SET_CART_QUANTITY": {
      if (action.quantity <= 0) {
        return {
          ...state,
          cart: state.cart.filter((item) => item.product.id !== action.productId),
        };
      }
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.product.id === action.productId
            ? { ...item, quantity: action.quantity }
            : item
        ),
      };
    }
    case "CLEAR_CART":
      return { ...state, cart: [] };
    
    case "CHECKOUT": {
      if (!validCart(state, state.cart)) return state;
      if (action.paymentMethod === "Offen" || action.paymentMethod === "Schulden") {
        if (state.debtors.filter(d => d.id === action.debtorId).length !== 1) return state;
      }
      
      const discountPercent = action.discount ?? 0;
      const { subtotal, total } = totals(state.cart, discountPercent);
      if (!Number.isFinite(total) || total <= 0 || discountPercent < 0 || discountPercent > 100) return state;
      const credit = action.paymentMethod === "Schulden" || action.paymentMethod === "Offen";
      if (credit) {
        const account = state.debtors.find(d => d.id === action.debtorId)!;
        const debt = toCents(action.debtAmount ?? total);
        if (!(debt > 0 && debt <= toCents(total) && debt + toCents(action.barAmount ?? 0) === toCents(total)) ||
            !Number.isSafeInteger(toCents(account.balance) + debt)) return state;
      } else if (action.debtAmount || action.debtorId) return state;

      const newSaleId = action.saleId ?? newRecordId("s");
      if (!newSaleId || state.sales.some(sale => sale.id === newSaleId)) return state;
      const newSale: Sale = {
        id: newSaleId,
        items: [...state.cart],
        subtotal,
        discount: discountPercent,
        total,
        date: new Date().toISOString(),
        paymentMethod: action.paymentMethod,
        barAmount: action.barAmount,
        debtAmount: action.debtAmount,
        debtorId: action.debtorId,
        status: "completed"
      };

      const updatedProducts = state.products.map(p => {
        const cartItem = state.cart.find(c => c.product.id === p.id);
        if (cartItem && !p.id.startsWith('manual-')) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      });

      let updatedDebtors = state.debtors;
      let newAuditLog = [...state.auditLog];

      if ((action.paymentMethod === "Offen" || action.paymentMethod === "Schulden") && action.debtorId) {
        const dAmount = toCents(action.debtAmount ?? total) / 100;
        updatedDebtors = state.debtors.map(d => 
          d.id === action.debtorId 
            ? {
                ...d,
                balance: (toCents(d.balance) + toCents(dAmount)) / 100,
                items: [
                  ...d.items,
                  ...state.cart.map((cartItem, idx) => ({
                    id: `di_${newSaleId}_${idx}`,
                    saleId: newSaleId,
                    date: new Date().toISOString(),
                    productName: cartItem.product.name,
                    quantity: cartItem.quantity,
                    unitPrice: cartItem.product.price,
                    totalPrice: cartItem.product.price * cartItem.quantity,
                    paid: false,
                  }))
                ]
              }
            : d
        );
        newAuditLog.push(createAudit("ADD_DEBT", action.debtorId, `Offener Betrag: €${dAmount.toFixed(2)} für ${state.cart.length} Artikel`));
      }

      newAuditLog.push(createAudit("SALE", newSaleId, `Verkauf: €${total.toFixed(2)} via ${action.paymentMethod}`));

      return {
        ...state,
        cart: [],
        sales: [newSale, ...state.sales],
        products: updatedProducts,
        debtors: updatedDebtors,
        auditLog: newAuditLog
      };
    }

    case "CANCEL_SALE": {
      const saleIndex = state.sales.findIndex(s => s.id === action.saleId);
      if (saleIndex === -1 || state.sales[saleIndex].status === "cancelled") return state;
      
      const sale = state.sales[saleIndex];
      if (cancellationBlock(state, sale)) return state;
      const updatedSales = [...state.sales];
      updatedSales[saleIndex] = { ...sale, status: "cancelled" };

      // Restore stock
      const updatedProducts = state.products.map(p => {
        const item = sale.items.find(i => i.product.id === p.id);
        if (item && !p.id.startsWith('manual-')) {
          return { ...p, stock: p.stock + item.quantity };
        }
        return p;
      });

      // Keep the original sale and audit trail. Remove only its open entries.
      const updatedDebtors = sale.debtorId ? state.debtors.map(d => d.id !== sale.debtorId ? d : {
        ...d,
        balance: (toCents(d.balance) - toCents(sale.debtAmount ?? sale.total)) / 100,
        items: d.items.filter(item => item.saleId !== sale.id),
      }) : state.debtors;

      const newAuditLog = [...state.auditLog, createAudit("CANCEL_SALE", sale.id, `Storno Verkauf: €${sale.total.toFixed(2)}. ${action.reason || ''}`)];

      return {
        ...state,
        sales: updatedSales,
        products: updatedProducts,
        debtors: updatedDebtors,
        auditLog: newAuditLog
      };
    }

    case "WITHDRAWAL": {
      if (action.quantity <= 0) return state;
      const product = state.products.find(p => p.id === action.productId);
      if (!product) return state;

      const newWithdrawal: Withdrawal = {
        id: `w_${Date.now()}`,
        date: new Date().toISOString(),
        productId: action.productId,
        quantity: action.quantity,
        note: action.note
      };

      const updatedProducts = state.products.map(p => 
        p.id === action.productId ? { ...p, stock: Math.max(0, p.stock - action.quantity) } : p
      );

      const newAuditLog = [...state.auditLog, createAudit("WITHDRAWAL", newWithdrawal.id, `Eigenentnahme: ${action.quantity}${product.unit || 'Stk'} ${product.name}. ${action.note}`)];

      return {
        ...state,
        withdrawals: [newWithdrawal, ...state.withdrawals],
        products: updatedProducts,
        auditLog: newAuditLog
      };
    }

    case "UPDATE_INVENTORY": {
      const product = state.products.find(p => p.id === action.productId);
      if (!product) return state;
      
      const diff = action.newStock - product.stock;
      const newAuditLog = [...state.auditLog, createAudit("STOCK_CORRECTION", action.productId, `Bestand ${product.name}: ${product.stock} -> ${action.newStock}. ${action.reason || ''}`)];

      return {
        ...state,
        products: state.products.map(p => 
          p.id === action.productId ? { ...p, stock: action.newStock } : p
        ),
        auditLog: newAuditLog
      };
    }

    case "ADD_DEBTOR": {
      if (state.debtors.some(d => d.id === action.id)) return state;
      const newDebtor: Debtor = {
        id: action.id ?? newRecordId("d"),
        name: action.name,
        phone: action.phone,
        balance: 0,
        items: [],
        payments: []
      };
      return {
        ...state,
        debtors: [...state.debtors, newDebtor]
      };
    }

    case "ADD_DEBT_ITEM": {
      const debtor = state.debtors.find(d => d.id === action.debtorId);
      const productName = action.productName.trim();
      const cents = toCents(action.quantity * action.unitPrice);
      if (!debtor || !productName || !Number.isFinite(action.quantity) ||
          action.quantity <= 0 || !Number.isFinite(action.unitPrice) ||
          action.unitPrice < 0 || !Number.isSafeInteger(toCents(debtor.balance) + cents)) return state;
      const item: DebtItem = {
        id: newRecordId("di"), date: new Date().toISOString(),
        productName, quantity: action.quantity, unitPrice: action.unitPrice,
        totalPrice: cents / 100, paid: false, manual: true,
      };
      return {
        ...state,
        debtors: state.debtors.map(d => d.id === debtor.id ? {
          ...d, items: [...d.items, item], balance: (Math.round(d.balance * 100) + cents) / 100,
        } : d),
        auditLog: [...state.auditLog, createAudit("ADD_DEBT", item.id, `Manueller Posten für ${debtor.id}: €${item.totalPrice.toFixed(2)}`)],
      };
    }

    case "REMOVE_DEBT_ITEM": {
      const debtor = state.debtors.find(d => d.id === action.debtorId);
      const item = debtor?.items.find(i => i.id === action.itemId);
      if (!debtor || !item?.manual || item.saleId || item.paid ||
          debtor.payments.some(p => p.status === "completed") ||
          Math.round(debtor.balance * 100) < Math.round(item.totalPrice * 100)) return state;
      return {
        ...state,
        debtors: state.debtors.map(d => d.id === debtor.id ? {
          ...d, items: d.items.filter(i => i.id !== item.id),
          balance: (Math.round(d.balance * 100) - Math.round(item.totalPrice * 100)) / 100,
        } : d),
        auditLog: [...state.auditLog, createAudit("REMOVE_DEBT_ITEM", item.id, `Manueller Posten für ${debtor.id} entfernt: €${item.totalPrice.toFixed(2)}`)],
      };
    }

    case "DELETE_DEBTOR": {
      if (state.debtors.some(d => d.id === action.id && (d.balance || d.items.length || d.payments.length))) return state;
      return {
        ...state,
        debtors: state.debtors.filter(d => d.id !== action.id)
      };
    }

    case "PAY_DEBT": {
      const debtor = state.debtors.find(d => d.id === action.debtorId);
      const amount = toCents(action.amount);
      if (!debtor || !validPayment(debtor.balance, action.amount)) return state;
      const paymentId = newRecordId("dp");

      let debtorName = "";
      const updatedDebtors = state.debtors.map(d => {
        if (d.id === action.debtorId) {
          debtorName = d.name;
          return {
            ...d,
            balance: (toCents(d.balance) - amount) / 100,
            payments: [...d.payments, { id: paymentId, date: new Date().toISOString(), amount: action.amount, status: "completed" as const }]
          };
        }
        return d;
      });

      const newAuditLog = [...state.auditLog, createAudit("PAY_DEBT", paymentId, `Teilzahlung: €${action.amount.toFixed(2)} von ${debtorName}`)];

      return {
        ...state,
        debtors: updatedDebtors,
        auditLog: newAuditLog
      };
    }

    case "CANCEL_PAYMENT": {
      const debtor = state.debtors.find(d => d.id === action.debtorId);
      if (!debtor) return state;
      const payment = debtor.payments.find(p => p.id === action.paymentId);
      if (!payment || !payment.id || state.debtors.filter(d => d.id === debtor.id).length !== 1 ||
          payment.status !== "completed" || !(payment.amount > 0) ||
          !Number.isSafeInteger(toCents(debtor.balance) + toCents(payment.amount)) ||
          debtor.payments.filter(p => p.id === payment.id).length !== 1) return state;

      const updatedDebtors = state.debtors.map(d => {
        if (d.id === action.debtorId) {
          return {
            ...d,
            balance: (toCents(d.balance) + toCents(payment.amount)) / 100,
            payments: d.payments.map(p => p.id === action.paymentId ? { ...p, status: "cancelled" as const } : p)
          };
        }
        return d;
      });

      const newAuditLog = [...state.auditLog, createAudit("CANCEL_PAYMENT", payment.id, `Storno Zahlung: €${payment.amount.toFixed(2)} bei ${debtor.name}. ${action.reason || ''}`)];

      return {
        ...state,
        debtors: updatedDebtors,
        auditLog: newAuditLog
      };
    }

    case "ADD_PRODUCT": {
      const newProduct: Product = {
        ...action.product,
        id: `p_${Date.now()}`
      };
      const newAuditLog = [...state.auditLog, createAudit("ADD_PRODUCT", newProduct.id, `Produkt angelegt: ${newProduct.name}`)];
      return {
        ...state,
        products: [...state.products, newProduct],
        auditLog: newAuditLog
      };
    }

    case "UPDATE_PRODUCT": {
      const newAuditLog = [...state.auditLog, createAudit("EDIT_PRODUCT", action.id, `Produkt bearbeitet: ID ${action.id}`)];
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.id ? { ...p, ...action.product } : p
        ),
        auditLog: newAuditLog
      };
    }

    case "DELETE_PRODUCT": {
      const product = state.products.find(p => p.id === action.id);
      const newAuditLog = [...state.auditLog, createAudit("DELETE_PRODUCT", action.id, `Produkt gelöscht: ${product?.name || action.id}`)];
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.id),
        auditLog: newAuditLog
      };
    }

    case "UPDATE_SETTINGS": {
      return {
        ...state,
        settings: { ...state.settings, ...action.settings }
      };
    }

    case "UNLOCK": {
      if (action.pin === state.settings.pin || !state.settings.isPinEnabled) {
        return { ...state, isUnlocked: true, lastActive: new Date().toISOString() };
      }
      return state;
    }

    case "LOCK": {
      return { ...state, isUnlocked: false };
    }

    case "UPDATE_LAST_ACTIVE": {
      return { ...state, lastActive: new Date().toISOString() };
    }
      
    case "ADD_DAILY_CLOSING": {
      const closing: DailyClosing = {
        id: `dc_${Date.now()}`,
        date: new Date().toISOString(),
        expectedCash: action.expectedCash,
        actualCash: action.actualCash,
        difference: action.difference,
        totalRevenue: action.totalRevenue,
        cardRevenue: action.cardRevenue,
        salesCount: action.salesCount
      };
      
      const audit = createAudit("DAILY_CLOSING", closing.id,
        `Tagesabschluss: Ist: €${closing.actualCash.toFixed(2)} | Soll: €${closing.expectedCash.toFixed(2)} | Diff: €${closing.difference.toFixed(2)}`);

      return {
        ...state,
        dailyClosings: [...(state.dailyClosings || []), closing],
        auditLog: [audit, ...state.auditLog]
      };
    }

    default:
      return state;
  }
}

const StoreContext = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
} | null>(null);

const LOCAL_STORAGE_KEY = "rechner_pro_state_v1";

function init(): State {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merging with initialState to ensure new properties exist in old saves
      return { ...initialState, ...parsed, isUnlocked: !parsed.settings?.isPinEnabled }; 
    }
  } catch (e) {
    console.error("Failed to parse saved state", e);
  }
  return initialState;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, init);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Auto-lock effect
  useEffect(() => {
    if (!state.settings.isPinEnabled || !state.isUnlocked) return;
    
    const interval = setInterval(() => {
      const lastActive = new Date(state.lastActive).getTime();
      const now = new Date().getTime();
      const diffMinutes = (now - lastActive) / 1000 / 60;
      
      if (diffMinutes >= state.settings.autoLockMinutes) {
        dispatch({ type: "LOCK" });
      }
    }, 60000); // check every minute

    const handleActivity = () => {
      dispatch({ type: "UPDATE_LAST_ACTIVE" });
    };

    window.addEventListener("touchstart", handleActivity);
    window.addEventListener("click", handleActivity);
    window.addEventListener("keydown", handleActivity);

    return () => {
      clearInterval(interval);
      window.removeEventListener("touchstart", handleActivity);
      window.removeEventListener("click", handleActivity);
      window.removeEventListener("keydown", handleActivity);
    };
  }, [state.settings.isPinEnabled, state.isUnlocked, state.lastActive, state.settings.autoLockMinutes]);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}

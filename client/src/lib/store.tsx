import React, { createContext, useContext, useReducer, ReactNode, useEffect } from "react";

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
  date: string;
  paymentMethod: "Bar" | "Rechnung" | "Schulden" | "Karte" | "Offen";
  barAmount?: number;
  debtAmount?: number;
  status: "completed" | "cancelled";
};

export type AuditType = "SALE" | "CANCEL_SALE" | "ADD_DEBT" | "PAY_DEBT" | "CANCEL_PAYMENT" | "ADD_PRODUCT" | "EDIT_PRODUCT" | "DELETE_PRODUCT" | "WITHDRAWAL" | "STOCK_CORRECTION";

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
};

export type State = {
  products: Product[];
  cart: CartItem[];
  sales: Sale[];
  debtors: Debtor[];
  auditLog: AuditEntry[];
  withdrawals: Withdrawal[];
  settings: Settings;
  isUnlocked: boolean;
  lastActive: string;
};

export type Action =
  | { type: "ADD_TO_CART"; product: Product; amount?: number }
  | { type: "REMOVE_FROM_CART"; productId: string; amount?: number }
  | { type: "SET_CART_QUANTITY"; productId: string; quantity: number }
  | { type: "CLEAR_CART" }
  | { type: "CHECKOUT"; paymentMethod: Sale["paymentMethod"]; debtorId?: string; barAmount?: number; debtAmount?: number }
  | { type: "CANCEL_SALE"; saleId: string; reason?: string }
  | { type: "UPDATE_INVENTORY"; productId: string; newStock: number; reason?: string }
  | { type: "WITHDRAWAL"; productId: string; quantity: number; note: string }
  | { type: "ADD_DEBTOR"; name: string; phone?: string }
  | { type: "DELETE_DEBTOR"; id: string }
  | { type: "PAY_DEBT"; debtorId: string; amount: number }
  | { type: "CANCEL_PAYMENT"; debtorId: string; paymentId: string; reason?: string }
  | { type: "ADD_PRODUCT"; product: Omit<Product, "id"> }
  | { type: "UPDATE_PRODUCT"; id: string; product: Partial<Product> }
  | { type: "DELETE_PRODUCT"; id: string }
  | { type: "UPDATE_SETTINGS"; settings: Partial<Settings> }
  | { type: "UNLOCK"; pin: string }
  | { type: "LOCK" }
  | { type: "UPDATE_LAST_ACTIVE" };

const initialState: State = {
  products: [
    { id: "p1", name: "Amnesia Haze", price: 12.0, stock: 250, category: "Sativa", color: "bg-emerald-100 text-emerald-700", unit: "g" },
    { id: "p2", name: "OG Kush", price: 10.5, stock: 150, category: "Indica", color: "bg-purple-100 text-purple-700", unit: "g" },
    { id: "p3", name: "White Widow", price: 11.0, stock: 300, category: "Hybrid", color: "bg-amber-100 text-amber-700", unit: "g" },
    { id: "p4", name: "Lemon Haze", price: 13.5, stock: 120, category: "Sativa", color: "bg-yellow-100 text-yellow-700", unit: "g" },
    { id: "p5", name: "Papers & Tips", price: 2.5, stock: 50, category: "Zubehör", color: "bg-gray-100 text-gray-700", unit: "Stk" },
  ],
  cart: [],
  sales: [],
  debtors: [],
  auditLog: [],
  withdrawals: [],
  settings: {
    pin: "1234",
    isPinEnabled: false,
    autoLockMinutes: 5,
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

function reducer(state: State, action: Action): State {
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
      if (state.cart.length === 0) return state;
      if (action.paymentMethod === "Offen" || action.paymentMethod === "Schulden") {
        if (!action.debtorId) return state; // Ensure customer is present
      }
      
      const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      const newSaleId = `s_${Date.now()}`;
      const newSale: Sale = {
        id: newSaleId,
        items: [...state.cart],
        total,
        date: new Date().toISOString(),
        paymentMethod: action.paymentMethod,
        barAmount: action.barAmount,
        debtAmount: action.debtAmount,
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
        const dAmount = action.debtAmount || total;
        updatedDebtors = state.debtors.map(d => 
          d.id === action.debtorId 
            ? {
                ...d,
                balance: d.balance + dAmount,
                items: [
                  ...d.items,
                  ...state.cart.map((cartItem, idx) => ({
                    id: `di_${Date.now()}_${idx}`,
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

      // We do NOT automatically remove debt from debtor here to keep it simple, 
      // or we could if we tracked exactly which debt was created by this sale.
      // For MVP, if it was a debt sale, we should ideally reverse it.
      let updatedDebtors = state.debtors;
      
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
      const newDebtor: Debtor = {
        id: `d_${Date.now()}`,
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

    case "DELETE_DEBTOR": {
      return {
        ...state,
        debtors: state.debtors.filter(d => d.id !== action.id)
      };
    }

    case "PAY_DEBT": {
      if (action.amount <= 0 || !action.debtorId) return state;
      const paymentId = `dp_${Date.now()}`;
      
      let debtorName = "";
      const updatedDebtors = state.debtors.map(d => {
        if (d.id === action.debtorId) {
          debtorName = d.name;
          return {
            ...d,
            balance: Math.max(0, d.balance - action.amount),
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
      if (!payment || payment.status === "cancelled") return state;

      const updatedDebtors = state.debtors.map(d => {
        if (d.id === action.debtorId) {
          return {
            ...d,
            balance: d.balance + payment.amount,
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

import React, { createContext, useContext, useReducer, ReactNode } from "react";

export type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  color: string;
  image?: string; // base64 or URL
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Sale = {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
  paymentMethod: "Bar" | "Rechnung" | "Schulden";
  debtorId?: string;
  barAmount?: number;
  debtAmount?: number;
};

export type Debtor = {
  id: string;
  name: string;
  balance: number;
  history: { date: string; amount: number; type: "charge" | "payment" }[];
};

type State = {
  products: Product[];
  cart: CartItem[];
  sales: Sale[];
  debtors: Debtor[];
};

type Action =
  | { type: "ADD_TO_CART"; product: Product }
  | { type: "REMOVE_FROM_CART"; productId: string }
  | { type: "CLEAR_CART" }
  | { type: "CHECKOUT"; paymentMethod: Sale["paymentMethod"]; debtorId?: string; barAmount?: number; debtAmount?: number }
  | { type: "UPDATE_INVENTORY"; productId: string; newStock: number }
  | { type: "PAY_DEBT"; debtorId: string; amount: number }
  | { type: "ADD_DEBTOR"; name: string }
  | { type: "ADD_PRODUCT"; product: Omit<Product, "id"> }
  | { type: "UPDATE_PRODUCT"; id: string; product: Partial<Product> }
  | { type: "DELETE_PRODUCT"; id: string };

const initialState: State = {
  products: [
    { id: "p1", name: "Bio Apfelsaft", price: 2.5, stock: 45, category: "Getränke", color: "bg-emerald-100 text-emerald-700" },
    { id: "p2", name: "Kaffee Crema", price: 4.99, stock: 12, category: "Lebensmittel", color: "bg-amber-100 text-amber-700" },
    { id: "p3", name: "Vollkornbrot", price: 3.2, stock: 8, category: "Bäckerei", color: "bg-orange-100 text-orange-700" },
    { id: "p4", name: "Schokoriegel", price: 1.2, stock: 110, category: "Snacks", color: "bg-red-100 text-red-700" },
    { id: "p5", name: "Mineralwasser", price: 0.99, stock: 200, category: "Getränke", color: "bg-blue-100 text-blue-700" },
    { id: "p6", name: "Gouda Käse", price: 2.8, stock: 15, category: "Frische", color: "bg-yellow-100 text-yellow-700" },
  ],
  cart: [],
  sales: [
    {
      id: "s1",
      items: [{ product: { id: "p1", name: "Bio Apfelsaft", price: 2.5, stock: 45, category: "Getränke", color: "" }, quantity: 2 }],
      total: 5.0,
      date: new Date(Date.now() - 86400000 * 2).toISOString(),
      paymentMethod: "Bar",
      barAmount: 5.0,
    },
    {
      id: "s2",
      items: [{ product: { id: "p2", name: "Kaffee Crema", price: 4.99, stock: 12, category: "Lebensmittel", color: "" }, quantity: 1 }],
      total: 4.99,
      date: new Date(Date.now() - 86400000 * 1).toISOString(),
      paymentMethod: "Bar",
      barAmount: 4.99,
    },
  ],
  debtors: [
    {
      id: "d1",
      name: "Max Mustermann",
      balance: 45.5,
      history: [
        { date: new Date(Date.now() - 86400000 * 5).toISOString(), amount: 45.5, type: "charge" }
      ]
    },
    {
      id: "d2",
      name: "Erika Musterfrau",
      balance: 12.0,
      history: [
        { date: new Date(Date.now() - 86400000 * 2).toISOString(), amount: 12.0, type: "charge" }
      ]
    }
  ]
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TO_CART": {
      const existing = state.cart.find((item) => item.product.id === action.product.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.product.id === action.product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return { ...state, cart: [...state.cart, { product: action.product, quantity: 1 }] };
    }
    case "REMOVE_FROM_CART": {
      const existing = state.cart.find((item) => item.product.id === action.productId);
      if (existing && existing.quantity > 1) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.product.id === action.productId
              ? { ...item, quantity: item.quantity - 1 }
              : item
          ),
        };
      }
      return {
        ...state,
        cart: state.cart.filter((item) => item.product.id !== action.productId),
      };
    }
    case "CLEAR_CART":
      return { ...state, cart: [] };
    
    case "CHECKOUT": {
      if (state.cart.length === 0) return state;
      
      const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      const newSale: Sale = {
        id: `s_${Date.now()}`,
        items: [...state.cart],
        total,
        date: new Date().toISOString(),
        paymentMethod: action.paymentMethod,
        debtorId: action.debtorId,
        barAmount: action.barAmount,
        debtAmount: action.debtAmount,
      };

      // Update inventory
      const updatedProducts = state.products.map(p => {
        const cartItem = state.cart.find(c => c.product.id === p.id);
        if (cartItem) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      });

      // Update debtors if needed
      let updatedDebtors = state.debtors;
      if (action.paymentMethod === "Rechnung" && action.debtorId) {
        updatedDebtors = state.debtors.map(d => 
          d.id === action.debtorId 
            ? { 
                ...d, 
                balance: d.balance + total,
                history: [...d.history, { date: new Date().toISOString(), amount: total, type: "charge" }]
              } 
            : d
        );
      } else if (action.paymentMethod === "Schulden" && action.debtAmount && action.debtAmount > 0) {
        // For "Schulden" payment type, create a debt record in debtors if needed
        // But in this case, user may not select a specific debtor
      }

      return {
        ...state,
        cart: [],
        sales: [newSale, ...state.sales],
        products: updatedProducts,
        debtors: updatedDebtors
      };
    }

    case "UPDATE_INVENTORY": {
      return {
        ...state,
        products: state.products.map(p => 
          p.id === action.productId ? { ...p, stock: action.newStock } : p
        )
      };
    }

    case "PAY_DEBT": {
      return {
        ...state,
        debtors: state.debtors.map(d => 
          d.id === action.debtorId
            ? {
                ...d,
                balance: Math.max(0, d.balance - action.amount),
                history: [...d.history, { date: new Date().toISOString(), amount: action.amount, type: "payment" }]
              }
            : d
        )
      };
    }

    case "ADD_DEBTOR": {
      const newDebtor: Debtor = {
        id: `d_${Date.now()}`,
        name: action.name,
        balance: 0,
        history: []
      };
      return {
        ...state,
        debtors: [...state.debtors, newDebtor]
      };
    }

    case "ADD_PRODUCT": {
      const newProduct: Product = {
        ...action.product,
        id: `p_${Date.now()}`
      };
      return {
        ...state,
        products: [...state.products, newProduct]
      };
    }

    case "UPDATE_PRODUCT": {
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.id ? { ...p, ...action.product } : p
        )
      };
    }

    case "DELETE_PRODUCT": {
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.id)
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

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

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

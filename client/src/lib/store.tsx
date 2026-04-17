import React, { createContext, useContext, useReducer, ReactNode } from "react";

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

export type Debtor = {
  id: string;
  name: string;
  balance: number;
  items: DebtItem[];
  payments: { date: string; amount: number }[];
};

export type Sale = {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
  paymentMethod: "Bar" | "Rechnung" | "Schulden";
  barAmount?: number;
  debtAmount?: number;
};

type State = {
  products: Product[];
  cart: CartItem[];
  sales: Sale[];
  debtors: Debtor[];
};

type Action =
  | { type: "ADD_TO_CART"; product: Product; amount?: number }
  | { type: "REMOVE_FROM_CART"; productId: string; amount?: number }
  | { type: "SET_CART_QUANTITY"; productId: string; quantity: number }
  | { type: "CLEAR_CART" }
  | { type: "CHECKOUT"; paymentMethod: Sale["paymentMethod"]; debtorId?: string; barAmount?: number; debtAmount?: number }
  | { type: "UPDATE_INVENTORY"; productId: string; newStock: number }
  | { type: "ADD_DEBTOR"; name: string }
  | { type: "DELETE_DEBTOR"; id: string }
  | { type: "ADD_DEBT_ITEM"; debtorId: string; productName: string; quantity: number; unitPrice: number }
  | { type: "REMOVE_DEBT_ITEM"; debtorId: string; itemId: string }
  | { type: "PAY_DEBT"; debtorId: string; amount: number }
  | { type: "ADD_PRODUCT"; product: Omit<Product, "id"> }
  | { type: "UPDATE_PRODUCT"; id: string; product: Partial<Product> }
  | { type: "DELETE_PRODUCT"; id: string };

const initialState: State = {
  products: [
    { id: "p1", name: "Bio Apfelsaft", price: 2.5, stock: 45, category: "Getränke", color: "bg-emerald-100 text-emerald-700", unit: "Stk" },
    { id: "p2", name: "Kaffee Crema", price: 4.99, stock: 12, category: "Lebensmittel", color: "bg-amber-100 text-amber-700", unit: "Stk" },
    { id: "p3", name: "Vollkornbrot", price: 3.2, stock: 8, category: "Bäckerei", color: "bg-orange-100 text-orange-700", unit: "Stk" },
    { id: "p4", name: "Schokoriegel", price: 1.2, stock: 110, category: "Snacks", color: "bg-red-100 text-red-700", unit: "Stk" },
    { id: "p5", name: "Mineralwasser", price: 0.99, stock: 200, category: "Getränke", color: "bg-blue-100 text-blue-700", unit: "Stk" },
    { id: "p6", name: "Gouda Käse", price: 12.9, stock: 15, category: "Frische", color: "bg-yellow-100 text-yellow-700", unit: "kg" },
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
      items: [
        {
          id: "di1",
          date: new Date(Date.now() - 86400000 * 5).toISOString(),
          productName: "Vollkornbrot",
          quantity: 5,
          unitPrice: 3.2,
          totalPrice: 16.0,
          paid: false,
        },
        {
          id: "di2",
          date: new Date(Date.now() - 86400000 * 3).toISOString(),
          productName: "Schokoriegel",
          quantity: 10,
          unitPrice: 1.2,
          totalPrice: 12.0,
          paid: false,
        },
        {
          id: "di3",
          date: new Date(Date.now() - 86400000 * 2).toISOString(),
          productName: "Mineralwasser",
          quantity: 30,
          unitPrice: 0.99,
          totalPrice: 29.7,
          paid: false,
        },
      ],
      payments: [
        { date: new Date(Date.now() - 86400000 * 1).toISOString(), amount: 12.2 }
      ],
    },
    {
      id: "d2",
      name: "Erika Musterfrau",
      balance: 8.0,
      items: [
        {
          id: "di4",
          date: new Date(Date.now() - 86400000 * 2).toISOString(),
          productName: "Bio Apfelsaft",
          quantity: 3,
          unitPrice: 2.5,
          totalPrice: 7.5,
          paid: false,
        },
        {
          id: "di5",
          date: new Date(Date.now() - 86400000 * 1).toISOString(),
          productName: "Gouda Käse",
          quantity: 2,
          unitPrice: 2.8,
          totalPrice: 5.6,
          paid: false,
        },
      ],
      payments: [
        { date: new Date(Date.now() - 86400000 * 1).toISOString(), amount: 5.1 }
      ],
    }
  ]
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TO_CART": {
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
              ? { ...item, quantity: item.quantity - amountToRemove }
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
      
      const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      const newSale: Sale = {
        id: `s_${Date.now()}`,
        items: [...state.cart],
        total,
        date: new Date().toISOString(),
        paymentMethod: action.paymentMethod,
        barAmount: action.barAmount,
        debtAmount: action.debtAmount,
      };

      const updatedProducts = state.products.map(p => {
        const cartItem = state.cart.find(c => c.product.id === p.id);
        if (cartItem) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      });

      let updatedDebtors = state.debtors;
      if (action.paymentMethod === "Schulden" && action.debtorId && action.debtAmount && action.debtAmount > 0) {
        updatedDebtors = state.debtors.map(d => 
          d.id === action.debtorId 
            ? {
                ...d,
                balance: d.balance + action.debtAmount,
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

    case "ADD_DEBTOR": {
      const newDebtor: Debtor = {
        id: `d_${Date.now()}`,
        name: action.name,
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

    case "ADD_DEBT_ITEM": {
      const totalPrice = action.quantity * action.unitPrice;
      return {
        ...state,
        debtors: state.debtors.map(d =>
          d.id === action.debtorId
            ? {
                ...d,
                balance: d.balance + totalPrice,
                items: [
                  ...d.items,
                  {
                    id: `di_${Date.now()}`,
                    date: new Date().toISOString(),
                    productName: action.productName,
                    quantity: action.quantity,
                    unitPrice: action.unitPrice,
                    totalPrice,
                    paid: false,
                  }
                ]
              }
            : d
        )
      };
    }

    case "REMOVE_DEBT_ITEM": {
      return {
        ...state,
        debtors: state.debtors.map(d =>
          d.id === action.debtorId
            ? {
                ...d,
                balance: d.balance - (d.items.find(i => i.id === action.itemId)?.totalPrice || 0),
                items: d.items.filter(i => i.id !== action.itemId)
              }
            : d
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
                payments: [...d.payments, { date: new Date().toISOString(), amount: action.amount }]
              }
            : d
        )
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

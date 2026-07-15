import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ShoppingCart, Plus, Minus, Search, Trash2, CreditCard, Banknote, FileText, Calculator, CheckCircle2, X, ChevronRight, Printer, Check } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";

import { motion, AnimatePresence } from "framer-motion";

// Helper to calculate total cannabis dispensed in grams
const calculateTotalCannabisGrams = (items: any[]) => {
  return items.reduce((total, item) => {
    // Only count products sold in grams (e.g. Sativa, Indica, Hybrid, Hasch)
    if (item.product.unit === 'g') {
      return total + item.quantity;
    }
    return total;
  }, 0);
};

export default function POS() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Alle");
  
  // Product Selection Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [inputType, setInputType] = useState<"weight" | "price">("weight");
  
  // Manual Item State
  const [isManualItemOpen, setIsManualItemOpen] = useState(false);
  const [manualPrice, setManualPrice] = useState("");
  const [manualName, setManualName] = useState("Diverses");

  // Checkout State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"Bar" | "Karte" | "Offen">("Bar");
  const [barAmount, setBarAmount] = useState("");
  const [debtName, setDebtName] = useState("");
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  
  const categories = useMemo(() => {
    return ["Alle", ...Array.from(new Set(state.products.map(p => p.category)))];
  }, [state.products]);

  const filteredProducts = useMemo(() => {
    let filtered = state.products;
    if (activeCategory !== "Alle") {
      filtered = filtered.filter(p => p.category === activeCategory);
    }
    if (searchQuery) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return filtered;
  }, [state.products, activeCategory, searchQuery]);

  const subtotal = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = subtotal * (1 - (discountPercent / 100));
  
  // Bar calculations
  const receivedAmount = parseFloat(barAmount || "0");
  const isUnderpaid = paymentMethod === "Bar" && barAmount && receivedAmount < total;
  const missingAmount = total - receivedAmount;
  const changeAmount = receivedAmount - total;

  // Receipt State
  const [lastSaleId, setLastSaleId] = useState<string | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  
  // Warning State for Dispensing Limit
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [dispenseWarning, setDispenseWarning] = useState("");

  // Cart Functions
  const addToCart = (product: Product, amount: number) => {
    dispatch({ type: "ADD_TO_CART", product, amount });
    navigator.vibrate?.(50);
  };

  const handleProductClick = (product: Product) => {
    if (product.unit === "Stk" || !product.unit) {
      addToCart(product, 1);
    } else {
      setSelectedProduct(product);
      setCustomAmount("");
      setInputType("weight");
    }
  };

  const handleAddCustomAmount = () => {
    if (!selectedProduct) return;
    let val = parseFloat(customAmount.replace(",", "."));
    if (isNaN(val) || val <= 0) return;

    let finalWeight = val;
    if (inputType === "price") {
      finalWeight = val / selectedProduct.price;
    }

    addToCart(selectedProduct, finalWeight);
    setSelectedProduct(null);
    setCustomAmount("");
  };

  const handleAddManualItem = () => {
    let price = parseFloat(manualPrice.replace(",", "."));
    if (isNaN(price) || price <= 0) return;
    
    const manualProduct: Product = {
      id: `manual-${Date.now()}`,
      name: manualName || "Diverses",
      price: price,
      unit: "Stk",
      stock: 999,
      category: "Sonstiges",
      color: "bg-gray-500 text-white"
    };
    
    addToCart(manualProduct, 1);
    setIsManualItemOpen(false);
    setManualPrice("");
    setManualName("Diverses");
  };

  const removeFromCart = (productId: string) => {
    dispatch({ type: "REMOVE_FROM_CART", productId });
    navigator.vibrate?.(50);
  };
  
  const deleteFromCart = (productId: string) => {
    const item = state.cart.find(i => i.product.id === productId);
    if (item) {
      for(let i = 0; i < item.quantity; i++) {
        dispatch({ type: "REMOVE_FROM_CART", productId });
      }
    }
  };

  const handleCheckout = () => {
    if (state.cart.length === 0) return;
    
    if (paymentMethod === "Bar") {
      if (isNaN(receivedAmount) || receivedAmount < total) {
        toast({ title: "Fehler", description: `Fehlbetrag: €${missingAmount.toFixed(2)}`, variant: "destructive" });
        return;
      }
      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod: "Bar",
        barAmount: total,
        discount: discountPercent
      });
    } else if (paymentMethod === "Offen") {
      if (!debtName.trim()) {
        toast({ title: "Fehler", description: "Name ist für offene Rechnungen erforderlich.", variant: "destructive" });
        return;
      }

      // Check daily limit for the customer
      if (state.settings.checkDispenseLimit) {
        const totalGramsInCart = calculateTotalCannabisGrams(state.cart);
        if (totalGramsInCart > 0) {
          const today = new Date().toISOString().split('T')[0];
          const existingDebtor = state.debtors.find(d => d.name.toLowerCase() === debtName.toLowerCase().trim());
          
          // Find previous sales for this debtor today
          let previousGramsToday = 0;
          if (existingDebtor) {
            const todaysSalesForDebtor = state.sales.filter(s => 
              s.debtorId === existingDebtor.id && 
              s.date.startsWith(today) && 
              s.status !== 'cancelled'
            );
            
            todaysSalesForDebtor.forEach(sale => {
              previousGramsToday += calculateTotalCannabisGrams(sale.items);
            });
          }

          const totalGramsToday = previousGramsToday + totalGramsInCart;
          
          // LEGAL LIMIT CHECK (e.g. 25g per day)
          if (totalGramsToday > 25) {
            setDispenseWarning(`Gesetzliches Tageslimit (25g) überschritten! Der Kunde "${debtName}" hat heute bereits ${previousGramsToday.toFixed(1)}g erhalten. Mit diesem Kauf (${totalGramsInCart.toFixed(1)}g) wären es insgesamt ${totalGramsToday.toFixed(1)}g.`);
            setIsWarningOpen(true);
            return; // Stop the checkout process
          }
        }
      }
      
      // Let's create or find the debtor
      const existingDebtor = state.debtors.find(d => d.name.toLowerCase() === debtName.toLowerCase().trim());
      let debtorId = existingDebtor?.id;
      
      if (!debtorId) {
        debtorId = `d_${Date.now()}`;
        dispatch({
          type: "ADD_DEBTOR",
          name: debtName.trim()
        });
      }

      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod: "Schulden",
        barAmount: 0,
        debtAmount: total,
        debtorId: debtorId,
        discount: discountPercent
      });
      
      // Add the debt to the debtor
      // Wait a tick for the sale to be processed to get the saleId
      setTimeout(() => {
        const sales = JSON.parse(localStorage.getItem('rechner_pro_state_v1') || '{}').sales || [];
        if (sales.length > 0) {
          const lastSale = sales[sales.length - 1];
          dispatch({
            type: "ADD_DEBT",
            debtorId: debtorId!,
            amount: total,
            note: `Verkauf ${lastSale.id.split('_')[1].substring(0, 6)}`,
            saleId: lastSale.id
          });
        }
      }, 50);

    } else {
      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod: "Rechnung", // mapping Karte to what store expects
        barAmount: 0,
        discount: discountPercent
      });
    }

    setBarAmount("");
    setDebtName("");
    setDiscountPercent(0);
    setPaymentMethod("Bar");
    setIsCheckoutOpen(false);
    
    // We assume the last sale in state is the one we just created
    // A slight delay ensures state has updated
    setTimeout(() => {
      const sales = JSON.parse(localStorage.getItem('rechner_pro_state_v1') || '{}').sales || [];
      if (sales.length > 0) {
        setLastSaleId(sales[sales.length - 1].id);
        setIsReceiptOpen(true);
      } else {
        toast({
          title: "Zahlung erfolgreich!",
          description: `Betrag: €${total.toFixed(2)} wurde gebucht.`,
        });
      }
    }, 100);
  };

  const addQuickAmount = (amount: number) => {
    setBarAmount((prev) => {
      const current = parseFloat(prev || "0");
      return (current + amount).toString();
    });
  };

  const setExactAmount = () => {
    setBarAmount(total.toFixed(2));
  };

  return (
    <Layout title="Kasse">
      <div className="flex flex-col h-full lg:flex-row gap-6 max-w-[1400px] mx-auto pb-24 lg:pb-0">
        
        {/* LEFT COLUMN: Products Area */}
        <div className="flex-1 flex flex-col min-h-0 order-2 lg:order-1">
          {/* Top Bar: Search & Manual */}
          <div className="flex gap-3 mb-6 px-4 lg:px-0">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
              <Input 
                placeholder="Artikel suchen..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-14 glass-lg border-white/10 h-16 text-xl rounded-3xl shadow-xl focus-visible:ring-primary/50 text-white placeholder:text-gray-500 transition-all"
              />
            </div>
            <Button 
              onClick={() => setIsManualItemOpen(true)}
              className="h-16 px-6 rounded-3xl glass-lg border-white/10 bg-white/5 hover:bg-white/10 text-white shadow-xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            >
              <Calculator className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg hidden sm:inline">Manuell</span>
            </Button>
          </div>

          {/* Category Filter */}
          <div className="mb-6 px-4 lg:px-0">
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="flex w-max space-x-2 p-1">
                {categories.map(category => (
                  <Button
                    key={category}
                    variant={activeCategory === category ? "default" : "outline"}
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-2xl h-12 px-6 text-sm font-bold transition-all ${
                      activeCategory === category 
                        ? "bg-primary text-white shadow-[0_0_20px_rgba(var(--primary),0.4)] border-none scale-105" 
                        : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {category}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="hidden" />
            </ScrollArea>
          </div>
          
          {/* Products Grid */}
          <ScrollArea className="flex-1 px-4 lg:px-0 pr-4 -mr-4">
            <motion.div 
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-8"
              initial="hidden"
              animate="show"
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
            >
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  variants={{
                    hidden: { opacity: 0, scale: 0.8, y: 20 },
                    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 25 } }
                  }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Card 
                    className="glass-lg border-white/5 overflow-hidden cursor-pointer transition-all duration-300 group hover:bg-white/10 rounded-[32px] p-1.5 shadow-xl hover:shadow-2xl hover:shadow-primary/10 h-full"
                    onClick={() => handleProductClick(product)}
                  >
                    <div className={`h-28 rounded-[24px] ${product.color} flex flex-col justify-center items-center p-4 text-center bg-opacity-80 backdrop-blur-md shadow-inner border border-white/10 relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent opacity-50"></div>
                      <span className="font-bold text-lg leading-tight line-clamp-3 relative z-10 text-shadow-sm">{product.name}</span>
                    </div>
                    <CardContent className="p-4 pt-3 flex flex-col gap-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-black text-white text-xl">€{product.price.toFixed(2)}</span>
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 bg-white/5 px-2 py-1 rounded-lg">
                          {product.unit !== "Stk" ? `pro ${product.unit}` : "Stk"}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </ScrollArea>
        </div>

        {/* RIGHT COLUMN: Cart */}
        <div className="w-full lg:w-[460px] flex flex-col order-1 lg:order-2 h-full px-4 lg:px-0 animate-fadeInRight" style={{animationDelay: '0.2s', animationFillMode: 'both'}}>
          <div className="flex-1 flex flex-col bg-black/40 backdrop-blur-2xl lg:rounded-[40px] border border-white/10 shadow-2xl overflow-hidden relative transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            
            {/* Cart Header */}
            <div className="p-6 pb-4 border-b border-white/5 flex justify-between items-center bg-white/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] animate-[shimmer_3s_infinite]"></div>
              <h2 className="text-2xl font-black text-white flex items-center gap-3 relative z-10">
                <ShoppingCart className="w-7 h-7 text-primary wiggle" />
                Warenkorb
              </h2>
              <div className="bg-white/10 text-white px-3 py-1 rounded-full text-sm font-bold shadow-inner relative z-10">
                {state.cart.reduce((sum, item) => sum + item.quantity, 0)} Artikel
              </div>
            </div>

            {/* Cart Items */}
            <ScrollArea className="flex-1 p-4 overflow-hidden relative">
              {state.cart.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full flex flex-col items-center justify-center text-gray-500 opacity-60 min-h-[300px]"
                >
                  <div className="w-24 h-24 rounded-full glass border-white/10 flex items-center justify-center mb-6 shadow-inner">
                    <ShoppingCart className="w-12 h-12 text-white/40" />
                  </div>
                  <p className="font-black text-2xl text-white mb-2">Warenkorb leer</p>
                  <p className="text-base font-medium">Tippe auf Artikel zum Hinzufügen</p>
                </motion.div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {state.cart.map((item) => (
                      <motion.div 
                        key={item.product.id} 
                        layout
                        initial={{ opacity: 0, x: 20, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -20, scale: 0.95, transition: { duration: 0.2 } }}
                        transition={{ type: "spring", stiffness: 500, damping: 35, mass: 1 }}
                        className="glass border-white/5 flex items-center p-3 pl-4 rounded-3xl gap-4 shadow-lg relative overflow-hidden group hover:bg-white/5 transition-colors"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary/50 rounded-l-3xl" />
                        
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-lg text-white truncate leading-tight mb-1">{item.product.name}</div>
                          <div className="text-sm font-medium text-gray-400">€{item.product.price.toFixed(2)}</div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-2">
                          <div className="font-black text-xl text-white">
                            €{(item.product.price * item.quantity).toFixed(2)}
                          </div>
                          
                          <div className="flex items-center gap-1 glass-sm rounded-2xl p-1 shadow-inner border border-white/5">
                            <motion.button 
                              whileHover={{ scale: 1.15, backgroundColor: "rgba(255,255,255,0.15)" }}
                              whileTap={{ scale: 0.8 }}
                              transition={{ type: "spring", stiffness: 400, damping: 17 }}
                              className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white/10 text-white" 
                              onClick={() => {
                              if (item.product.unit === "g" || item.product.unit === "kg" || item.product.unit === "l") {
                                const newQuantity = Math.max(0, item.quantity - 0.1);
                                if (newQuantity <= 0.01) { // Floating point precision check
                                  deleteFromCart(item.product.id);
                                } else {
                                  dispatch({ type: "SET_CART_QUANTITY", productId: item.product.id, quantity: newQuantity });
                                }
                              } else {
                                removeFromCart(item.product.id);
                              }
                            }}>
                              <Minus className="h-4 w-4" />
                            </motion.button>
                            
                            <motion.div 
                              key={item.quantity}
                              initial={{ scale: 1.5, color: "var(--primary)" }}
                              animate={{ scale: 1, color: "white" }}
                              transition={{ type: "spring", stiffness: 500, damping: 20 }}
                              className="w-12 text-center font-black text-sm"
                            >
                              {item.product.unit === "Stk" ? item.quantity : item.quantity.toFixed(1)}
                            </motion.div>
                            
                            <motion.button 
                              whileHover={{ scale: 1.15, backgroundColor: "rgba(255,255,255,0.15)" }}
                              whileTap={{ scale: 0.8 }}
                              transition={{ type: "spring", stiffness: 400, damping: 17 }}
                              className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white/10 text-white" 
                              onClick={() => {
                                const incrementAmount = item.product.unit === "Stk" ? 1 : 0.1;
                                addToCart(item.product, incrementAmount);
                              }}>
                              <Plus className="h-4 w-4" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </ScrollArea>

            {/* Checkout Action Area */}
            <div className="p-6 glass-lg border-t border-white/10 bg-black/60 relative z-30">
              
              <div className="flex justify-between items-center mb-3 px-2">
                <span className="text-gray-400 text-sm font-bold uppercase tracking-widest">Rabatt (%)</span>
                <div className="flex gap-2">
                  {[0, 10, 20].map(percent => (
                    <Button 
                      key={percent}
                      variant="outline" 
                      size="sm"
                      className={`rounded-xl h-8 px-3 font-bold transition-all ${discountPercent === percent ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "glass border-white/5 text-gray-400 hover:text-white hover:bg-white/10"}`}
                      onClick={() => setDiscountPercent(percent)}
                    >
                      {percent === 0 ? 'Kein' : `-${percent}%`}
                    </Button>
                  ))}
                </div>
              </div>

              {discountPercent > 0 && (
                <div className="flex justify-between items-center mb-2 px-2 text-emerald-400 font-medium">
                  <span>Zwischensumme</span>
                  <span className="line-through">€{subtotal.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between items-end mb-6 px-2">
                <span className="text-gray-400 text-base font-bold uppercase tracking-widest">Summe</span>
                <span className={`text-5xl font-black tracking-tighter drop-shadow-lg ${discountPercent > 0 ? 'text-emerald-400' : 'text-white'}`}>
                  €{total.toFixed(2)}
                </span>
              </div>

              <Button 
                className={`w-full h-20 rounded-[24px] text-2xl font-black tracking-wide transition-all duration-500 overflow-hidden relative group ${
                  total === 0 
                    ? "opacity-50 cursor-not-allowed glass border-white/5 text-gray-500" 
                    : "bg-primary hover:bg-primary/90 text-white shadow-[0_10px_40px_rgba(var(--primary),0.4)] hover:shadow-[0_15px_50px_rgba(var(--primary),0.6)] border-none hover:-translate-y-1 active:scale-[0.98]"
                }`} 
                onClick={() => setIsCheckoutOpen(true)}
                disabled={total === 0}
              >
                {total > 0 && (
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                )}
                <span className="relative z-10 flex items-center gap-2">
                  Zahlen
                  <ChevronRight className={`h-8 w-8 ${total > 0 ? 'group-hover:translate-x-2 transition-transform duration-300' : ''}`} />
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Product Weight/Price Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-[400px] rounded-[40px] glass-lg border-white/10 p-8 shadow-2xl bg-black/80 backdrop-blur-3xl">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-white text-3xl font-black text-center tracking-tight">
              {selectedProduct?.name}
            </DialogTitle>
            <p className="text-center text-gray-400 font-medium">€{selectedProduct?.price.toFixed(2)} / {selectedProduct?.unit}</p>
          </DialogHeader>
          
          <div className="py-4 space-y-8">
            <div className="flex bg-black/40 p-1.5 rounded-[24px] border border-white/5 shadow-inner">
              <Button 
                variant="ghost" 
                className={`flex-1 rounded-[20px] h-12 text-base font-bold transition-all ${inputType === "weight" ? "bg-white/20 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                onClick={() => {
                  setInputType("weight");
                  setCustomAmount("");
                }}
              >
                Menge ({selectedProduct?.unit})
              </Button>
              <Button 
                variant="ghost" 
                className={`flex-1 rounded-[20px] h-12 text-base font-bold transition-all ${inputType === "price" ? "bg-white/20 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                onClick={() => {
                  setInputType("price");
                  setCustomAmount("");
                }}
              >
                Preis (€)
              </Button>
            </div>

            {inputType === "weight" && (
              <div className="grid grid-cols-4 gap-2">
                {[0.1, 0.2, 0.5, 1, 2, 3, 5, 10].map(amount => (
                  <Button
                    key={amount}
                    variant="outline"
                    className="h-14 text-lg font-bold rounded-2xl glass border-white/10 hover:bg-white/10 text-white transition-all active:scale-95"
                    onClick={() => {
                      if (!selectedProduct) return;
                      addToCart(selectedProduct, amount);
                      setSelectedProduct(null);
                      setCustomAmount("");
                      toast({
                        title: "Zum Warenkorb hinzugefügt",
                        description: `${amount}${selectedProduct.unit} ${selectedProduct.name}`,
                      });
                    }}
                  >
                    {amount}
                  </Button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full text-center text-5xl font-black h-24 glass border-white/10 rounded-[28px] focus-visible:ring-primary/50 text-white shadow-inner"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddCustomAmount();
                    }
                  }}
                />
                <div className="absolute right-6 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-500 pointer-events-none">
                  {inputType === "weight" ? selectedProduct?.unit : "€"}
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              className="w-full h-16 rounded-[24px] text-xl font-black bg-primary hover:bg-primary/90 text-white shadow-[0_0_30px_rgba(var(--primary),0.4)] border-none"
              onClick={handleAddCustomAmount}
              disabled={!customAmount || parseFloat(customAmount.replace(",", ".")) <= 0}
            >
              Hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manual Item Modal */}
      <Dialog open={isManualItemOpen} onOpenChange={setIsManualItemOpen}>
        <DialogContent className="max-w-[400px] rounded-[40px] glass-lg border-white/10 p-8 shadow-2xl bg-black/80 backdrop-blur-3xl">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-white text-3xl font-black text-center tracking-tight">
              Freier Artikel
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-6">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-gray-400 uppercase tracking-wider px-2">Preis (€)</Label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                  className="w-full text-center text-5xl font-black h-24 glass border-white/10 rounded-[28px] focus-visible:ring-primary/50 text-white shadow-inner"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddManualItem();
                    }
                  }}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-bold text-gray-400 uppercase tracking-wider px-2">Bezeichnung (Optional)</Label>
              <Input
                placeholder="Diverses"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="w-full h-16 glass border-white/10 rounded-[24px] px-6 text-xl focus-visible:ring-primary/50 text-white"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddManualItem();
                  }
                }}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              className="w-full h-16 rounded-[24px] text-xl font-black bg-primary hover:bg-primary/90 text-white shadow-[0_0_30px_rgba(var(--primary),0.4)] border-none"
              onClick={handleAddManualItem}
              disabled={!manualPrice || parseFloat(manualPrice.replace(",", ".")) <= 0}
            >
              Hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Checkout Payment Sheet */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-[600px] w-[95vw] rounded-[48px] glass-lg border-white/10 p-1 shadow-2xl bg-black/80 backdrop-blur-3xl [&>button]:hidden">
          <div className="p-8 pb-4 flex justify-between items-start">
            <div>
              <h2 className="text-gray-400 font-bold uppercase tracking-widest mb-1 text-sm">Zu Zahlen</h2>
              <div className="text-6xl font-black text-white tracking-tighter">€{total.toFixed(2)}</div>
            </div>
            <DialogClose asChild>
              <Button size="icon" variant="ghost" className="h-12 w-12 rounded-full glass border-white/10 text-white hover:bg-white/10">
                <X className="h-6 w-6" />
              </Button>
            </DialogClose>
          </div>

          <div className="p-4">
            {/* Payment Methods */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <Button 
                variant="outline" 
                className={`flex flex-col h-24 gap-2 text-sm rounded-[24px] transition-all font-bold ${paymentMethod === "Bar" ? "bg-primary text-white shadow-[0_0_30px_rgba(var(--primary),0.4)] border-none scale-105" : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/5"}`}
                onClick={() => setPaymentMethod("Bar")}
              >
                <Banknote className="h-8 w-8 mb-1" />
                <span>Bar</span>
              </Button>
              <Button 
                variant="outline" 
                className={`flex flex-col h-24 gap-2 text-sm rounded-[24px] transition-all font-bold ${paymentMethod === "Karte" ? "bg-blue-500 text-white shadow-[0_0_30px_rgba(59,130,246,0.4)] border-none scale-105" : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/5"}`}
                onClick={() => setPaymentMethod("Karte")}
              >
                <CreditCard className="h-8 w-8 mb-1" />
                <span>Karte</span>
              </Button>
              <Button 
                variant="outline" 
                className={`flex flex-col h-24 gap-2 text-sm rounded-[24px] transition-all font-bold ${paymentMethod === "Offen" ? "bg-orange-500 text-white shadow-[0_0_30px_rgba(249,115,22,0.4)] border-none scale-105" : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/5"}`}
                onClick={() => setPaymentMethod("Offen")}
              >
                <FileText className="h-8 w-8 mb-1" />
                <span>Offen</span>
              </Button>
            </div>

            {/* Dynamic Payment Panel */}
            <div className="glass-sm border border-white/5 rounded-[32px] p-6 mb-6 min-h-[220px] flex flex-col justify-center bg-white/5">
              
              {paymentMethod === "Bar" && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                    <Button variant="outline" className="glass border-white/10 shrink-0 h-12 rounded-[16px] font-bold px-6 hover:bg-white/10 text-white" onClick={setExactAmount}>Exakt</Button>
                    <Button variant="outline" className="glass border-white/10 shrink-0 h-12 rounded-[16px] font-bold px-6 hover:bg-white/10 text-white" onClick={() => addQuickAmount(10)}>+10€</Button>
                    <Button variant="outline" className="glass border-white/10 shrink-0 h-12 rounded-[16px] font-bold px-6 hover:bg-white/10 text-white" onClick={() => addQuickAmount(20)}>+20€</Button>
                    <Button variant="outline" className="glass border-white/10 shrink-0 h-12 rounded-[16px] font-bold px-6 hover:bg-white/10 text-white" onClick={() => addQuickAmount(50)}>+50€</Button>
                    <Button variant="outline" className="glass border-white/10 shrink-0 h-12 rounded-[16px] font-bold px-6 hover:bg-white/10 text-white" onClick={() => addQuickAmount(100)}>+100€</Button>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex-1">
                      <Label className="text-sm text-gray-400 mb-2 block font-bold uppercase tracking-widest px-2">Gegeben (€)</Label>
                      <Input 
                        type="number" 
                        placeholder="0.00"
                        step="0.01"
                        value={barAmount}
                        onChange={(e) => setBarAmount(e.target.value)}
                        className="glass border-white/10 text-white text-4xl h-20 font-black rounded-[24px] px-6 focus-visible:ring-primary/50"
                      />
                    </div>
                    <div className="flex-1 text-right glass-lg border-white/5 rounded-[24px] p-4 h-20 flex flex-col justify-center relative overflow-hidden">
                      {barAmount ? (
                        isUnderpaid ? (
                          <>
                            <div className="absolute inset-0 bg-red-500/10 pointer-events-none"></div>
                            <div className="text-xs text-red-400 mb-0.5 font-bold uppercase tracking-widest relative z-10">Fehlbetrag</div>
                            <div className="text-3xl font-black text-red-400 relative z-10">€{missingAmount.toFixed(2)}</div>
                          </>
                        ) : (
                          <>
                            <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none"></div>
                            <div className="text-xs text-emerald-400 mb-0.5 font-bold uppercase tracking-widest relative z-10">Rückgeld</div>
                            <div className="text-3xl font-black text-emerald-400 relative z-10">€{changeAmount.toFixed(2)}</div>
                          </>
                        )
                      ) : (
                        <>
                          <div className="text-xs text-gray-500 mb-0.5 font-bold uppercase tracking-widest">Rückgeld</div>
                          <div className="text-3xl font-black text-gray-500">€0.00</div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === "Karte" && (
                <div className="flex flex-col items-center justify-center text-center animate-fadeIn space-y-4">
                  <div className="w-24 h-24 rounded-full bg-blue-500/20 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full border-4 border-blue-500/30 border-t-blue-400 animate-spin"></div>
                    <CreditCard className="w-10 h-10 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white mb-1">Kartenterminal aktiv</h3>
                    <p className="text-blue-200/60 font-medium">Bitte dem Kunden das Terminal übergeben...</p>
                  </div>
                </div>
              )}

              {paymentMethod === "Offen" && (
                <div className="animate-fadeIn w-full">
                  <div className="space-y-6">
                    <div className="text-center mb-4">
                      <div className="w-16 h-16 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto mb-3">
                        <FileText className="w-8 h-8 text-orange-400" />
                      </div>
                      <h3 className="text-xl font-black text-white">Auf Rechnung buchen</h3>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-bold text-gray-400 uppercase tracking-wider px-2">Kundenname</Label>
                      <Input
                        placeholder="Name des Kunden eingeben..."
                        value={debtName}
                        onChange={(e) => setDebtName(e.target.value)}
                        className="w-full h-16 glass border-white/10 rounded-[24px] px-6 text-xl focus-visible:ring-primary/50 text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            <Button 
              className={`w-full h-20 rounded-[28px] text-2xl font-black tracking-wide transition-all duration-300 ${
                (paymentMethod === "Bar" && isUnderpaid) || (paymentMethod === "Offen" && !debtName.trim())
                  ? "bg-white/5 text-gray-500 cursor-not-allowed" 
                  : paymentMethod === "Karte"
                    ? "bg-blue-500 hover:bg-blue-400 text-white shadow-[0_10px_40px_rgba(59,130,246,0.4)] border-none"
                    : paymentMethod === "Offen"
                      ? "bg-orange-500 hover:bg-orange-400 text-white shadow-[0_10px_40px_rgba(249,115,22,0.4)] border-none"
                      : "bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_10px_40px_rgba(16,185,129,0.4)] border-none"
              }`} 
              onClick={handleCheckout}
              disabled={(paymentMethod === "Bar" && isUnderpaid) || (paymentMethod === "Offen" && !debtName.trim())}
            >
              {paymentMethod === "Karte" ? "Kartenzahlung erfolgreich" : "Zahlung abschließen"}
              <CheckCircle2 className="ml-3 h-8 w-8" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Warning Modal for Limit Exceeded */}
      <Dialog open={isWarningOpen} onOpenChange={setIsWarningOpen}>
        <DialogContent className="max-w-[400px] rounded-[32px] glass-lg border-red-500/30 p-1 shadow-2xl bg-black/90 backdrop-blur-3xl [&>button]:hidden">
          <div className="p-8 text-center space-y-4">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-2 animate-pulse">
              <X className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-2xl font-black text-white">Limit überschritten!</h2>
            <p className="text-gray-300 font-medium">{dispenseWarning}</p>
          </div>
          <div className="p-4 bg-black/40">
            <Button 
              className="w-full h-14 rounded-xl font-bold bg-white/10 hover:bg-white/20 text-white"
              onClick={() => setIsWarningOpen(false)}
            >
              Abbrechen
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Receipt Modal */}
      <Dialog open={isReceiptOpen} onOpenChange={setIsReceiptOpen}>
        <DialogContent className="max-w-[400px] rounded-3xl glass-lg border-white/10 p-0 shadow-2xl overflow-hidden [&>button]:hidden">
          <div className="bg-white text-black p-6 font-mono text-sm relative">
            {/* Logo/Header */}
            <div className="text-center mb-6 border-b-2 border-black border-dashed pb-4">
              <h2 className="text-2xl font-black uppercase tracking-widest">Rechner Pro</h2>
              <p className="text-xs mt-1">Musterstr. 123, 12345 Berlin</p>
              <p className="text-xs">Steuer-Nr: 123/456/789</p>
            </div>
            
            {/* Meta */}
            <div className="flex justify-between mb-4 text-xs font-bold">
              <span>Beleg: {lastSaleId?.split('_')[1]?.substring(0, 6)}</span>
              <span>{new Date().toLocaleDateString('de-DE')} {new Date().toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'})}</span>
            </div>

            {/* Items */}
            <div className="space-y-2 mb-4 border-b-2 border-black border-dashed pb-4">
              {state.sales.find(s => s.id === lastSaleId)?.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <div className="flex-1">
                    <div className="font-bold">{item.product.name}</div>
                    <div className="text-xs text-gray-600">
                      {item.product.unit === 'Stk' ? item.quantity : item.quantity.toFixed(1)}{item.product.unit === 'Stk' ? 'x' : item.product.unit} à €{item.product.price.toFixed(2)}
                    </div>
                  </div>
                  <div className="font-bold text-right">
                    €{(item.product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1 mb-6 border-b-2 border-black border-dashed pb-4">
              {state.sales.find(s => s.id === lastSaleId)?.discount ? (
                <>
                  <div className="flex justify-between">
                    <span>Zwischensumme</span>
                    <span>€{state.sales.find(s => s.id === lastSaleId)?.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-red-600">
                    <span>Rabatt ({state.sales.find(s => s.id === lastSaleId)?.discount}%)</span>
                    <span>-€{((state.sales.find(s => s.id === lastSaleId)?.subtotal || 0) * ((state.sales.find(s => s.id === lastSaleId)?.discount || 0)/100)).toFixed(2)}</span>
                  </div>
                </>
              ) : null}
              <div className="flex justify-between text-lg font-black pt-2">
                <span>GESAMT</span>
                <span>€{state.sales.find(s => s.id === lastSaleId)?.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="text-center text-xs font-bold mb-4">
              <p>Zahlungsart: {state.sales.find(s => s.id === lastSaleId)?.paymentMethod}</p>
              <p className="mt-4 italic">Vielen Dank für deinen Einkauf!</p>
            </div>
            
            {/* Cut line decoration at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-gray-300 to-transparent opacity-50" style={{ backgroundImage: 'linear-gradient(to right, #ccc 50%, rgba(255,255,255,0) 0%)', backgroundPosition: 'bottom', backgroundSize: '10px 1px', backgroundRepeat: 'repeat-x' }}></div>
          </div>
          
          {/* Actions */}
          <div className="p-4 grid grid-cols-2 gap-3 bg-black/60">
            <Button 
              className="h-12 rounded-xl font-bold bg-white text-black hover:bg-gray-200 shadow-xl"
              onClick={() => {
                toast({ title: "Druckauftrag gesendet", description: "Der Beleg wird gedruckt." });
                setIsReceiptOpen(false);
              }}
            >
              <Printer className="mr-2 h-5 w-5" />
              Drucken
            </Button>
            <Button 
              className="h-12 rounded-xl font-bold bg-primary hover:bg-primary/90 text-white shadow-xl border-none"
              onClick={() => setIsReceiptOpen(false)}
            >
              <Check className="mr-2 h-5 w-5" />
              Fertig
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

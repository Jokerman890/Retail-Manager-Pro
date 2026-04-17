import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingCart, Plus, Minus, Search, Trash2, CreditCard, Banknote, FileText, Calculator } from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function POS() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Bar" | "Karte" | "Offen">("Bar");
  const [barAmount, setBarAmount] = useState("");
  
  // Offen Form State
  const [debtName, setDebtName] = useState("");
  const [debtPhone, setDebtPhone] = useState("");

  // Product Selection Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [inputType, setInputType] = useState<"weight" | "price">("weight");
  
  // Manual Item State
  const [isManualItemOpen, setIsManualItemOpen] = useState(false);
  const [manualPrice, setManualPrice] = useState("");
  const [manualName, setManualName] = useState("Diverses");
  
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
    // We would need a DELETE_FROM_CART action in store, but for now we can 
    // repeatedly remove until quantity is 0, or add the new action
    const item = state.cart.find(i => i.product.id === productId);
    if (item) {
      for(let i = 0; i < item.quantity; i++) {
        dispatch({ type: "REMOVE_FROM_CART", productId });
      }
    }
  };

  const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  
  // Bar calculations
  const receivedAmount = parseFloat(barAmount || "0");
  const isUnderpaid = paymentMethod === "Bar" && barAmount && receivedAmount < total;
  const missingAmount = total - receivedAmount;
  const changeAmount = receivedAmount - total;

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
        barAmount: total
      });
    } else if (paymentMethod === "Offen") {
      if (!debtName.trim()) {
        toast({ title: "Fehler", description: "Name ist für offene Rechnungen erforderlich.", variant: "destructive" });
        return;
      }
      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod: "Schulden",
        barAmount: 0,
        debtAmount: total
      });
      // In a real app we would dispatch a CREATE_DEBT action here with the name/phone
    } else {
      // Karte
      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod: "Rechnung", // mapping Karte to what store expects
        barAmount: 0
      });
    }

    setBarAmount("");
    setDebtName("");
    setDebtPhone("");
    setPaymentMethod("Bar");
    toast({
      title: "Verkauf erfolgreich!",
      description: `Betrag: €${total.toFixed(2)}`,
    });
  };

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return state.products;
    return state.products.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [state.products, searchQuery]);

  // Quick Amount Buttons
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
    <Layout title="Verkauf">
      <div className="flex flex-col h-full lg:flex-row gap-4 max-w-6xl mx-auto pb-24 lg:pb-0">
        
        {/* LEFT COLUMN: Products Area */}
        <div className="flex-1 flex flex-col min-h-0 order-2 lg:order-1 px-4 lg:px-0">
          {/* Top Area: Search */}
          <div className="mb-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
              <Input 
                placeholder="Produkte suchen..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-14 glass border-white/10 h-16 text-xl rounded-2xl shadow-xl shadow-black/20 focus-visible:ring-primary/50"
              />
            </div>
            <Button 
              onClick={() => setIsManualItemOpen(true)}
              className="h-16 w-16 shrink-0 rounded-2xl glass border-white/10 bg-white/5 hover:bg-white/10 text-white shadow-xl shadow-black/20 flex flex-col gap-1 px-0"
            >
              <Calculator className="h-6 w-6 text-primary" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Manuell</span>
            </Button>
          </div>
          
          <ScrollArea className="flex-1 pr-2 -mr-2">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pb-8 animate-stagger">
              {filteredProducts.map((product) => (
                <Card 
                  key={product.id} 
                  className="glass-lg border-white/5 overflow-hidden cursor-pointer active:scale-[0.98] transition-all duration-200 group hover:bg-white/5 rounded-3xl p-1"
                  onClick={() => handleProductClick(product)}
                >
                  <div className={`h-20 rounded-2xl ${product.color} flex flex-col justify-center items-center p-2 text-center bg-opacity-80 backdrop-blur-md shadow-inner border border-white/10`}>
                    <span className="font-bold text-base leading-tight line-clamp-2">{product.name}</span>
                  </div>
                  <CardContent className="p-3 flex justify-between items-center text-sm">
                    <span className="font-black text-white text-lg">€{product.price.toFixed(2)}{product.unit !== "Stk" ? <span className="text-xs text-gray-400 font-normal ml-1">/ {product.unit}</span> : ""}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-white/5 px-2 py-1 rounded-md">{product.stock} {product.unit || "Stk"}</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* RIGHT COLUMN: Cashier / Checkout Area */}
        <div className="w-full lg:w-[420px] flex flex-col order-1 lg:order-2 bg-black/20 backdrop-blur-xl lg:rounded-3xl border border-white/5 shadow-2xl lg:mb-4 lg:mr-4 z-20 overflow-hidden relative">
          
          {/* Middle Area: Cart List */}
          <ScrollArea className="flex-1 min-h-[250px] p-4">
            {state.cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-60 min-h-[200px]">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4 shadow-inner">
                  <ShoppingCart className="w-10 h-10 text-white/40" />
                </div>
                <p className="font-bold text-lg text-white mb-1">Warenkorb leer</p>
                <p className="text-sm font-medium">Tippe auf Artikel zum Hinzufügen</p>
              </div>
            ) : (
              <div className="space-y-3">
                {state.cart.map((item) => (
                  <div key={item.product.id} className="glass-lg border-white/5 flex items-center p-3 rounded-2xl gap-3 shadow-sm relative overflow-hidden group hover:bg-white/5 transition-colors">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/50" />
                    <div className="flex-1 min-w-0 pl-1">
                      <div className="font-bold text-base text-white truncate leading-tight mb-0.5">{item.product.name}</div>
                      <div className="text-xs font-medium text-gray-400">€{item.product.price.toFixed(2)}</div>
                    </div>
                    
                    <div className="flex items-center gap-1 glass rounded-xl p-1 shadow-inner border border-white/5">
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-white/10 text-white" onClick={() => {
                        if (item.product.unit === "g" || item.product.unit === "kg" || item.product.unit === "l") {
                          const newQuantity = Math.max(0, item.quantity - (item.product.unit === "g" ? 100 : 0.1));
                          if (newQuantity === 0) {
                            deleteFromCart(item.product.id);
                          } else {
                            dispatch({ type: "SET_CART_QUANTITY", productId: item.product.id, quantity: newQuantity });
                          }
                        } else {
                          removeFromCart(item.product.id);
                        }
                      }}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      
                      <div className="relative flex items-center">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && val >= 0) {
                              if (val === 0) {
                                deleteFromCart(item.product.id);
                              } else {
                                dispatch({ type: "SET_CART_QUANTITY", productId: item.product.id, quantity: val });
                              }
                            }
                          }}
                          className="w-14 text-center font-black text-base bg-transparent border-none focus:ring-0 text-white p-0 m-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          step={item.product.unit === "Stk" ? "1" : (item.product.unit === "g" ? "10" : "0.01")}
                        />
                        <span className="text-[10px] text-gray-400 absolute -right-2 top-1/2 -translate-y-1/2 pointer-events-none">{item.product.unit}</span>
                      </div>
                      
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-white/10 text-white" onClick={() => {
                        if (item.product.unit === "g" || item.product.unit === "kg" || item.product.unit === "l") {
                          const newQuantity = item.quantity + (item.product.unit === "g" ? 100 : 0.1);
                          dispatch({ type: "SET_CART_QUANTITY", productId: item.product.id, quantity: newQuantity });
                        } else {
                          addToCart(item.product, 1);
                        }
                      }}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="font-black text-base w-16 text-right text-white">
                      €{(item.product.price * item.quantity).toFixed(2)}
                    </div>
                    
                    <Button size="icon" variant="ghost" className="h-10 w-10 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors" onClick={() => deleteFromCart(item.product.id)}>
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Bottom Area: Checkout Terminal */}
          <div className="p-5 glass-lg border-t border-white/10 bg-black/40 relative z-30">
            {/* Total Display */}
            <div className="flex justify-between items-end mb-5">
              <span className="text-gray-400 text-sm font-bold uppercase tracking-wider">Gesamt</span>
              <span className="text-5xl font-black text-white tracking-tighter shadow-sm">
                €{total.toFixed(2)}
              </span>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              <Button 
                variant={paymentMethod === "Bar" ? "default" : "outline"} 
                className={`flex flex-col h-16 gap-1 text-xs rounded-2xl transition-all font-bold ${paymentMethod === "Bar" ? "bg-primary text-white shadow-[0_0_20px_rgba(var(--primary),0.4)] border-none" : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/5"}`}
                onClick={() => setPaymentMethod("Bar")}
                disabled={total === 0}
              >
                <Banknote className="h-6 w-6" />
                <span>Bar</span>
              </Button>
              <Button 
                variant={paymentMethod === "Karte" ? "default" : "outline"} 
                className={`flex flex-col h-16 gap-1 text-xs rounded-2xl transition-all font-bold ${paymentMethod === "Karte" ? "bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] border-none" : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/5"}`}
                onClick={() => setPaymentMethod("Karte")}
                disabled={total === 0}
              >
                <CreditCard className="h-6 w-6" />
                <span>Karte</span>
              </Button>
              <Button 
                variant={paymentMethod === "Offen" ? "default" : "outline"} 
                className={`flex flex-col h-16 gap-1 text-xs rounded-2xl transition-all font-bold ${paymentMethod === "Offen" ? "bg-orange-500 text-white shadow-[0_0_20px_rgba(249,115,22,0.4)] border-none" : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/5"}`}
                onClick={() => setPaymentMethod("Offen")}
                disabled={total === 0}
              >
                <FileText className="h-6 w-6" />
                <span>Offen</span>
              </Button>
            </div>

            {/* Dynamic Payment Panels */}
            {total > 0 && (
              <div className="mb-5 animate-fadeInUp min-h-[140px]">
                
                {/* BAR PANEL */}
                {paymentMethod === "Bar" && (
                  <div className="space-y-4">
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0 h-10 rounded-xl font-bold px-4 hover:bg-white/10" onClick={setExactAmount}>Exakt</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0 h-10 rounded-xl font-bold px-4 hover:bg-white/10" onClick={() => addQuickAmount(5)}>+5€</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0 h-10 rounded-xl font-bold px-4 hover:bg-white/10" onClick={() => addQuickAmount(10)}>+10€</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0 h-10 rounded-xl font-bold px-4 hover:bg-white/10" onClick={() => addQuickAmount(20)}>+20€</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0 h-10 rounded-xl font-bold px-4 hover:bg-white/10" onClick={() => addQuickAmount(50)}>+50€</Button>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <Label className="text-xs text-gray-400 mb-1.5 block font-bold uppercase tracking-wider px-1">Gegeben (€)</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00"
                          step="0.01"
                          value={barAmount}
                          onChange={(e) => setBarAmount(e.target.value)}
                          className="glass border-white/10 text-white text-2xl h-16 font-black rounded-2xl px-4 focus-visible:ring-primary/50 text-center"
                        />
                      </div>
                      <div className="flex-1 text-right glass-lg border-white/5 rounded-2xl p-3 h-16 flex flex-col justify-center">
                        {barAmount ? (
                          isUnderpaid ? (
                            <>
                              <div className="text-[10px] text-red-400 mb-0.5 font-bold uppercase tracking-wider">Fehlbetrag</div>
                              <div className="text-2xl font-black text-red-400">€{missingAmount.toFixed(2)}</div>
                            </>
                          ) : (
                            <>
                              <div className="text-[10px] text-emerald-400 mb-0.5 font-bold uppercase tracking-wider">Rückgeld</div>
                              <div className="text-2xl font-black text-emerald-400">€{changeAmount.toFixed(2)}</div>
                            </>
                          )
                        ) : (
                          <>
                            <div className="text-[10px] text-gray-500 mb-0.5 font-bold uppercase tracking-wider">Rückgeld</div>
                            <div className="text-2xl font-black text-gray-500">€0.00</div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* KARTE PANEL */}
                {paymentMethod === "Karte" && (
                  <div className="h-[128px] flex items-center justify-center glass-lg border-blue-500/20 bg-blue-500/5 rounded-2xl text-center p-4">
                    <div>
                      <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-3 animate-pulse">
                        <CreditCard className="w-8 h-8 text-blue-400" />
                      </div>
                      <p className="text-sm font-bold text-white">Bitte Karte vorhalten</p>
                    </div>
                  </div>
                )}

                {/* OFFEN PANEL */}
                {paymentMethod === "Offen" && (
                  <div className="space-y-3 glass-lg border-orange-500/20 bg-orange-500/5 p-4 rounded-2xl h-[128px] flex flex-col justify-center">
                    <div>
                      <Input 
                        placeholder="Kundenname (Pflichtfeld)" 
                        value={debtName}
                        onChange={(e) => setDebtName(e.target.value)}
                        className="glass border-white/10 h-12 mb-3 rounded-xl focus-visible:ring-orange-500/50"
                      />
                      <Input 
                        placeholder="Telefonnummer (Optional)" 
                        value={debtPhone}
                        onChange={(e) => setDebtPhone(e.target.value)}
                        className="glass border-white/10 h-12 rounded-xl focus-visible:ring-orange-500/50"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Finalize Button */}
            <Button 
              size="lg" 
              className={`w-full h-16 text-xl font-black transition-all rounded-2xl ${
                total === 0 
                  ? "opacity-50 cursor-not-allowed glass border-white/5 text-gray-500" 
                  : isUnderpaid
                    ? "bg-red-500/20 text-red-200 border border-red-500/50 hover:bg-red-500/30"
                    : paymentMethod === "Karte"
                      ? "bg-blue-500 hover:bg-blue-400 text-white shadow-[0_10px_30px_rgba(59,130,246,0.3)] border-none"
                      : paymentMethod === "Offen"
                        ? "bg-orange-500 hover:bg-orange-400 text-white shadow-[0_10px_30px_rgba(249,115,22,0.3)] border-none"
                        : "bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_10px_30px_rgba(16,185,129,0.3)] border-none"
              }`} 
              onClick={handleCheckout}
              disabled={total === 0 || !!isUnderpaid}
            >
              {total === 0 ? "Warenkorb leer" : 
               isUnderpaid ? `Es fehlen €${missingAmount.toFixed(2)}` : 
               paymentMethod === "Offen" ? "Als Schuld speichern" : 
               "Abschließen"}
            </Button>
          </div>
        </div>
      </div>

      {/* Product Weight/Price Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="max-w-[340px] rounded-3xl glass-lg border-white/10 p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-white text-xl font-bold text-center">
              {selectedProduct?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-6">
            <div className="flex bg-black/40 p-1 rounded-2xl border border-white/5">
              <Button 
                variant="ghost" 
                className={`flex-1 rounded-xl h-10 text-sm font-bold transition-all ${inputType === "weight" ? "bg-primary text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                onClick={() => {
                  setInputType("weight");
                  setCustomAmount("");
                }}
              >
                Menge ({selectedProduct?.unit})
              </Button>
              <Button 
                variant="ghost" 
                className={`flex-1 rounded-xl h-10 text-sm font-bold transition-all ${inputType === "price" ? "bg-primary text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                onClick={() => {
                  setInputType("price");
                  setCustomAmount("");
                }}
              >
                Preis (€)
              </Button>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="relative w-full">
                <Input
                  type="number"
                  placeholder="0"
                  step="0.01"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full text-center text-4xl font-black h-20 glass border-white/10 rounded-2xl pr-12 focus-visible:ring-primary/50"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddCustomAmount();
                    }
                  }}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-400 pointer-events-none">
                  {inputType === "weight" ? selectedProduct?.unit : "€"}
                </span>
              </div>
              
              <div className="mt-4 text-center glass border-white/5 px-4 py-2 rounded-xl text-sm font-bold text-primary shadow-inner w-full">
                {inputType === "weight" 
                  ? `= €${((parseFloat(customAmount.replace(",", ".") || "0")) * (selectedProduct?.price || 0)).toFixed(2)}`
                  : `= ${((parseFloat(customAmount.replace(",", ".") || "0")) / (selectedProduct?.price || 1)).toFixed(3)} ${selectedProduct?.unit}`}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              className="w-full h-14 rounded-2xl text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(var(--primary),0.3)] border-none"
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
        <DialogContent className="max-w-[340px] rounded-3xl glass-lg border-white/10 p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-white text-xl font-bold text-center">
              Freier Artikel
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Preis (€)</Label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                  className="w-full text-center text-4xl font-black h-20 glass border-white/10 rounded-2xl focus-visible:ring-primary/50"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddManualItem();
                    }
                  }}
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Bezeichnung (Optional)</Label>
              <Input
                placeholder="Diverses"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="w-full h-14 glass border-white/10 rounded-2xl px-4 text-lg focus-visible:ring-primary/50 text-white"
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
              className="w-full h-14 rounded-2xl text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(var(--primary),0.3)] border-none"
              onClick={handleAddManualItem}
              disabled={!manualPrice || parseFloat(manualPrice.replace(",", ".")) <= 0}
            >
              Hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

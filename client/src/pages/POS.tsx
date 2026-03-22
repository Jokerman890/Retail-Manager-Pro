import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingCart, Plus, Minus, Search, Trash2, CreditCard, Banknote, FileText } from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function POS() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Bar" | "Karte" | "Offen">("Bar");
  const [barAmount, setBarAmount] = useState("");
  
  // Offen Form State
  const [debtName, setDebtName] = useState("");
  const [debtPhone, setDebtPhone] = useState("");
  
  const addToCart = (product: Product) => {
    dispatch({ type: "ADD_TO_CART", product });
    navigator.vibrate?.(50);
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
      <div className="flex flex-col h-full lg:flex-row gap-4 max-w-6xl mx-auto">
        
        {/* LEFT COLUMN: Products Area */}
        <div className="flex-1 flex flex-col min-h-0 order-2 lg:order-1">
          {/* Top Area: Search */}
          <div className="mb-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input 
              placeholder="Produkte suchen..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 glass border-white/10 h-12 text-lg rounded-xl"
            />
          </div>
          
          <ScrollArea className="flex-1 pr-2">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pb-24 lg:pb-4 animate-stagger">
              {filteredProducts.map((product) => (
                <Card 
                  key={product.id} 
                  className="glass-sm border-white/10 overflow-hidden cursor-pointer active:scale-95 transition-all duration-200 group hover:border-white/20 hover:shadow-lg hover:shadow-purple-500/10"
                  onClick={() => addToCart(product)}
                >
                  <div className={`h-16 ${product.color} flex flex-col justify-center items-center p-2 text-center bg-opacity-70 backdrop-blur-sm`}>
                    <span className="font-bold text-sm leading-tight line-clamp-2">{product.name}</span>
                  </div>
                  <CardContent className="p-3 flex justify-between items-center text-sm backdrop-blur-sm">
                    <span className="font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">€{product.price.toFixed(2)}</span>
                    <span className="text-gray-400 text-xs">{product.stock}</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* RIGHT COLUMN: Cashier / Checkout Area */}
        <div className="w-full lg:w-[400px] flex flex-col border-l border-white/5 order-1 lg:order-2 bg-background/50 z-20">
          
          {/* Middle Area: Cart List */}
          <ScrollArea className="flex-1 min-h-[200px] p-4 border-b border-white/5">
            {state.cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                <ShoppingCart className="w-12 h-12 mb-2" />
                <p>Warenkorb ist leer</p>
              </div>
            ) : (
              <div className="space-y-2">
                {state.cart.map((item) => (
                  <div key={item.product.id} className="glass-sm border-white/5 flex items-center p-2 rounded-lg gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-white truncate">{item.product.name}</div>
                      <div className="text-xs text-gray-400">€{item.product.price.toFixed(2)}</div>
                    </div>
                    
                    <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-md" onClick={() => removeFromCart(item.product.id)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-md" onClick={() => addToCart(item.product)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="font-bold text-sm w-16 text-right">
                      €{(item.product.price * item.quantity).toFixed(2)}
                    </div>
                    
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-400/10 ml-1" onClick={() => deleteFromCart(item.product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Bottom Area: Checkout Terminal */}
          <div className="p-4 bg-black/40 backdrop-blur-md sticky bottom-0">
            {/* Total Display */}
            <div className="flex justify-between items-end mb-4">
              <span className="text-gray-400 text-sm font-medium">Gesamt</span>
              <span className="text-4xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                €{total.toFixed(2)}
              </span>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <Button 
                variant={paymentMethod === "Bar" ? "default" : "outline"} 
                className={`flex flex-col h-14 gap-1 text-xs rounded-xl transition-all ${paymentMethod === "Bar" ? "glass-lg border-purple-500/50 bg-gradient-to-br from-purple-500/30 to-pink-500/30 text-white" : "glass border-white/10 text-gray-400 hover:text-white"}`}
                onClick={() => setPaymentMethod("Bar")}
                disabled={total === 0}
              >
                <Banknote className="h-5 w-5" />
                <span>Bar</span>
              </Button>
              <Button 
                variant={paymentMethod === "Karte" ? "default" : "outline"} 
                className={`flex flex-col h-14 gap-1 text-xs rounded-xl transition-all ${paymentMethod === "Karte" ? "glass-lg border-blue-500/50 bg-gradient-to-br from-blue-500/30 to-cyan-500/30 text-white" : "glass border-white/10 text-gray-400 hover:text-white"}`}
                onClick={() => setPaymentMethod("Karte")}
                disabled={total === 0}
              >
                <CreditCard className="h-5 w-5" />
                <span>Karte</span>
              </Button>
              <Button 
                variant={paymentMethod === "Offen" ? "default" : "outline"} 
                className={`flex flex-col h-14 gap-1 text-xs rounded-xl transition-all ${paymentMethod === "Offen" ? "glass-lg border-orange-500/50 bg-gradient-to-br from-orange-500/30 to-red-500/30 text-white" : "glass border-white/10 text-gray-400 hover:text-white"}`}
                onClick={() => setPaymentMethod("Offen")}
                disabled={total === 0}
              >
                <FileText className="h-5 w-5" />
                <span>Offen</span>
              </Button>
            </div>

            {/* Dynamic Payment Panels */}
            {total > 0 && (
              <div className="mb-4 animate-fadeInUp min-h-[120px]">
                
                {/* BAR PANEL */}
                {paymentMethod === "Bar" && (
                  <div className="space-y-3">
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0" onClick={setExactAmount}>Exakt</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0" onClick={() => addQuickAmount(5)}>+5€</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0" onClick={() => addQuickAmount(10)}>+10€</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0" onClick={() => addQuickAmount(20)}>+20€</Button>
                      <Button size="sm" variant="outline" className="glass border-white/10 shrink-0" onClick={() => addQuickAmount(50)}>+50€</Button>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <Label className="text-xs text-gray-400 mb-1 block">Erhalten</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00"
                          step="0.01"
                          value={barAmount}
                          onChange={(e) => setBarAmount(e.target.value)}
                          className="glass border-white/20 text-white text-xl h-12 font-bold"
                        />
                      </div>
                      <div className="flex-1 text-right">
                        {barAmount ? (
                          isUnderpaid ? (
                            <>
                              <div className="text-xs text-red-400 mb-1">Fehlbetrag</div>
                              <div className="text-xl font-bold text-red-400">€{missingAmount.toFixed(2)}</div>
                            </>
                          ) : (
                            <>
                              <div className="text-xs text-emerald-400 mb-1">Rückgeld</div>
                              <div className="text-xl font-bold text-emerald-400">€{changeAmount.toFixed(2)}</div>
                            </>
                          )
                        ) : (
                          <>
                            <div className="text-xs text-gray-500 mb-1">Rückgeld</div>
                            <div className="text-xl font-bold text-gray-600">€0.00</div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* KARTE PANEL */}
                {paymentMethod === "Karte" && (
                  <div className="h-[104px] flex items-center justify-center glass-sm border-white/5 rounded-xl text-center p-4">
                    <div>
                      <CreditCard className="w-8 h-8 mx-auto mb-2 text-blue-400 opacity-50" />
                      <p className="text-sm text-gray-300">Bereit für Kartenzahlung.</p>
                    </div>
                  </div>
                )}

                {/* OFFEN PANEL */}
                {paymentMethod === "Offen" && (
                  <div className="space-y-3 glass-sm border-orange-500/20 p-3 rounded-xl">
                    <div>
                      <Input 
                        placeholder="Kundenname (Pflichtfeld)" 
                        value={debtName}
                        onChange={(e) => setDebtName(e.target.value)}
                        className="glass border-white/10 h-10 mb-2"
                      />
                      <Input 
                        placeholder="Telefonnummer (Optional)" 
                        value={debtPhone}
                        onChange={(e) => setDebtPhone(e.target.value)}
                        className="glass border-white/10 h-10"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Finalize Button */}
            <Button 
              size="lg" 
              className={`w-full h-14 text-lg font-bold transition-all ${
                total === 0 
                  ? "opacity-50 cursor-not-allowed glass border-white/5" 
                  : isUnderpaid
                    ? "bg-red-500/20 text-red-200 border border-red-500/50 hover:bg-red-500/30"
                    : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 glow-primary text-white shadow-xl shadow-purple-500/20"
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
    </Layout>
  );
}

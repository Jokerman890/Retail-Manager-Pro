import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function POS() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"Bar" | "Rechnung" | "Schulden">("Bar");
  const [barAmount, setBarAmount] = useState("");
  const [debtAmount, setDebtAmount] = useState("");

  const addToCart = (product: Product) => {
    dispatch({ type: "ADD_TO_CART", product });
    navigator.vibrate?.(50);
  };

  const removeFromCart = (productId: string) => {
    dispatch({ type: "REMOVE_FROM_CART", productId });
    navigator.vibrate?.(50);
  };

  const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = () => {
    if (paymentMethod === "Bar") {
      const bar = parseFloat(barAmount || "0");
      if (isNaN(bar) || bar < total) {
        toast({ title: "Fehler", description: `Mindestens €${total.toFixed(2)} erforderlich.`, variant: "destructive" });
        return;
      }
      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod,
        barAmount: bar
      });
    } else if (paymentMethod === "Schulden") {
      const debt = parseFloat(debtAmount || "0");
      if (isNaN(debt) || debt < 0) {
        toast({ title: "Fehler", description: "Schuldenanteil muss >= 0 sein.", variant: "destructive" });
        return;
      }
      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod,
        barAmount: total - debt,
        debtAmount: debt
      });
    } else {
      dispatch({ 
        type: "CHECKOUT", 
        paymentMethod,
        barAmount: 0
      });
    }

    setIsCheckoutOpen(false);
    setBarAmount("");
    setDebtAmount("");
    toast({
      title: "Verkauf erfolgreich!",
      description: `Betrag: €${total.toFixed(2)}`,
    });
  };

  return (
    <Layout title="Kasse">
      <div className="flex flex-col h-full">
        <ScrollArea className="flex-1 p-4">
          <div className="grid grid-cols-2 gap-3 pb-24">
            {state.products.map((product) => (
              <Card 
                key={product.id} 
                className="overflow-hidden cursor-pointer active:scale-95 transition-transform shadow-sm border-border/50"
                onClick={() => addToCart(product)}
                data-testid={`product-${product.id}`}
              >
                {product.image && (
                  <div className="h-20 bg-muted overflow-hidden">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className={`${!product.image ? "h-20" : "h-12"} ${product.color} flex flex-col justify-center items-center p-2 text-center`}>
                  <span className="font-semibold text-sm leading-tight line-clamp-2">{product.name}</span>
                </div>
                <CardContent className="p-2 bg-card flex justify-between items-center text-xs">
                  <span className="font-bold text-primary">€{product.price.toFixed(2)}</span>
                  <span className="text-muted-foreground">{product.stock} da</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        {state.cart.length > 0 && (
          <div className="fixed bottom-[80px] left-0 right-0 px-4 w-full max-w-md mx-auto z-30 animate-in slide-in-from-bottom-8">
            <Drawer open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
              <DrawerTrigger asChild>
                <Button className="w-full h-14 rounded-2xl shadow-xl bg-primary text-primary-foreground flex justify-between px-6 items-center text-lg">
                  <div className="flex items-center gap-2">
                    <div className="bg-primary-foreground/20 rounded-full w-8 h-8 flex items-center justify-center text-sm">
                      {state.cart.reduce((s, i) => s + i.quantity, 0)}
                    </div>
                    <span>Warenkorb</span>
                  </div>
                  <span className="font-bold">€{total.toFixed(2)}</span>
                </Button>
              </DrawerTrigger>
              <DrawerContent className="max-w-md mx-auto">
                <DrawerHeader>
                  <DrawerTitle>Kasse ({state.cart.reduce((s, i) => s + i.quantity, 0)} Artikel)</DrawerTitle>
                  <DrawerDescription>Überprüfe die Artikel und wähle eine Zahlungsart.</DrawerDescription>
                </DrawerHeader>
                
                <div className="p-4">
                  <ScrollArea className="max-h-[25vh] -mx-4 px-4 mb-4">
                    <div className="space-y-3">
                      {state.cart.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center bg-muted/50 p-2 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{item.product.name}</div>
                            <div className="text-xs text-muted-foreground">€{item.product.price.toFixed(2)} / Stk</div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button size="icon" variant="outline" className="h-7 w-7 rounded-full text-xs" onClick={() => removeFromCart(item.product.id)}>
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-5 text-center font-medium text-sm">{item.quantity}</span>
                            <Button size="icon" variant="outline" className="h-7 w-7 rounded-full text-xs" onClick={() => addToCart(item.product)}>
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  <div className="border-t pt-4 space-y-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Gesamtbetrag</span>
                      <span>€{total.toFixed(2)}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Button 
                        variant={paymentMethod === "Bar" ? "default" : "outline"} 
                        className="flex flex-col h-14 gap-1 text-xs"
                        onClick={() => setPaymentMethod("Bar")}
                      >
                        <span>💵</span>
                        <span>Bargeld</span>
                      </Button>
                      <Button 
                        variant={paymentMethod === "Rechnung" ? "default" : "outline"} 
                        className="flex flex-col h-14 gap-1 text-xs"
                        onClick={() => setPaymentMethod("Rechnung")}
                      >
                        <span>📋</span>
                        <span>Rechnung</span>
                      </Button>
                      <Button 
                        variant={paymentMethod === "Schulden" ? "default" : "outline"} 
                        className="flex flex-col h-14 gap-1 text-xs"
                        onClick={() => setPaymentMethod("Schulden")}
                      >
                        <span>💳</span>
                        <span>Schulden</span>
                      </Button>
                    </div>

                    {paymentMethod === "Bar" && (
                      <div className="animate-in fade-in slide-in-from-top-2 space-y-2">
                        <label className="text-xs font-medium">Erhaltener Betrag (€)</label>
                        <Input 
                          type="number" 
                          placeholder={total.toFixed(2)}
                          step="0.01"
                          value={barAmount}
                          onChange={(e) => setBarAmount(e.target.value)}
                          className="text-lg font-semibold"
                        />
                        {barAmount && parseFloat(barAmount) > total && (
                          <div className="text-sm text-emerald-600 font-medium">
                            Wechselgeld: €{(parseFloat(barAmount) - total).toFixed(2)}
                          </div>
                        )}
                      </div>
                    )}

                    {paymentMethod === "Schulden" && (
                      <div className="animate-in fade-in slide-in-from-top-2 space-y-2">
                        <label className="text-xs font-medium">Schuldenanteil (€) / Rest als Bargeld</label>
                        <Input 
                          type="number" 
                          placeholder="0.00"
                          step="0.01"
                          value={debtAmount}
                          onChange={(e) => setDebtAmount(e.target.value)}
                          className="text-lg font-semibold"
                        />
                        {debtAmount && (
                          <div className="text-xs text-muted-foreground grid grid-cols-2 gap-2">
                            <div className="bg-muted p-2 rounded text-center">
                              Schulden: €{debtAmount}
                            </div>
                            <div className="bg-muted p-2 rounded text-center">
                              Bargeld: €{(total - parseFloat(debtAmount || "0")).toFixed(2)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <DrawerFooter>
                  <Button size="lg" className="w-full" onClick={handleCheckout}>
                    Zahlen (€{total.toFixed(2)})
                  </Button>
                  <DrawerClose asChild>
                    <Button variant="outline">Abbrechen</Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </div>
        )}
      </div>
    </Layout>
  );
}

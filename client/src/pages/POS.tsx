import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingCart, Plus, Minus, CreditCard, Banknote, FileText } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function POS() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"Bar" | "Karte" | "Rechnung">("Bar");
  const [selectedDebtor, setSelectedDebtor] = useState<string>("");

  const addToCart = (product: Product) => {
    dispatch({ type: "ADD_TO_CART", product });
    navigator.vibrate?.(50); // Haptic feedback if supported
  };

  const removeFromCart = (productId: string) => {
    dispatch({ type: "REMOVE_FROM_CART", productId });
    navigator.vibrate?.(50);
  };

  const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = () => {
    if (paymentMethod === "Rechnung" && !selectedDebtor) {
      toast({ title: "Fehler", description: "Bitte wähle einen Kunden aus.", variant: "destructive" });
      return;
    }

    dispatch({ 
      type: "CHECKOUT", 
      paymentMethod,
      debtorId: paymentMethod === "Rechnung" ? selectedDebtor : undefined
    });
    setIsCheckoutOpen(false);
    toast({
      title: "Verkauf erfolgreich!",
      description: `Betrag: €${total.toFixed(2)} über ${paymentMethod}`,
    });
  };

  return (
    <Layout title="Kasse">
      <div className="flex flex-col h-full">
        {/* Products Grid */}
        <ScrollArea className="flex-1 p-4">
          <div className="grid grid-cols-2 gap-3 pb-24">
            {state.products.map((product) => (
              <Card 
                key={product.id} 
                className="overflow-hidden cursor-pointer active:scale-95 transition-transform shadow-sm border-border/50"
                onClick={() => addToCart(product)}
                data-testid={`product-${product.id}`}
              >
                <div className={`h-24 ${product.color} flex flex-col justify-center items-center p-2 text-center`}>
                  <span className="font-semibold text-sm leading-tight line-clamp-2">{product.name}</span>
                </div>
                <CardContent className="p-3 bg-card flex justify-between items-center">
                  <span className="font-bold text-primary">€{product.price.toFixed(2)}</span>
                  <span className="text-xs text-muted-foreground">{product.stock} auf Lager</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        {/* Floating Cart Summary / Checkout Trigger */}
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
                  <DrawerTitle>Warenkorb ({state.cart.reduce((s, i) => s + i.quantity, 0)} Artikel)</DrawerTitle>
                  <DrawerDescription>Überprüfe die Artikel und wähle eine Zahlungsmethode.</DrawerDescription>
                </DrawerHeader>
                
                <div className="p-4">
                  <ScrollArea className="max-h-[30vh] -mx-4 px-4 mb-4">
                    <div className="space-y-3">
                      {state.cart.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center bg-muted/50 p-2 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{item.product.name}</div>
                            <div className="text-xs text-muted-foreground">€{item.product.price.toFixed(2)} / Stk</div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" onClick={() => removeFromCart(item.product.id)}>
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-4 text-center font-medium">{item.quantity}</span>
                            <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" onClick={() => addToCart(item.product)}>
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  <div className="border-t pt-4 space-y-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total</span>
                      <span>€{total.toFixed(2)}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Button 
                        variant={paymentMethod === "Bar" ? "default" : "outline"} 
                        className="flex flex-col h-16 gap-1"
                        onClick={() => setPaymentMethod("Bar")}
                      >
                        <Banknote className="h-5 w-5" />
                        <span className="text-xs">Bar</span>
                      </Button>
                      <Button 
                        variant={paymentMethod === "Karte" ? "default" : "outline"} 
                        className="flex flex-col h-16 gap-1"
                        onClick={() => setPaymentMethod("Karte")}
                      >
                        <CreditCard className="h-5 w-5" />
                        <span className="text-xs">Karte</span>
                      </Button>
                      <Button 
                        variant={paymentMethod === "Rechnung" ? "default" : "outline"} 
                        className="flex flex-col h-16 gap-1"
                        onClick={() => setPaymentMethod("Rechnung")}
                      >
                        <FileText className="h-5 w-5" />
                        <span className="text-xs">Rechnung</span>
                      </Button>
                    </div>

                    {paymentMethod === "Rechnung" && (
                      <div className="animate-in fade-in slide-in-from-top-2">
                        <Select value={selectedDebtor} onValueChange={setSelectedDebtor}>
                          <SelectTrigger>
                            <SelectValue placeholder="Kunde auswählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            {state.debtors.map(d => (
                              <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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

import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PackageMinus, Search } from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function WithdrawalPage() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");

  const filteredProducts = useMemo(() => {
    let filtered = state.products;
    if (searchQuery) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return filtered;
  }, [state.products, searchQuery]);

  const handleWithdrawal = () => {
    const qty = parseFloat(quantity.replace(",", "."));
    if (isNaN(qty) || qty <= 0) {
      toast({ title: "Fehler", description: "Ungültige Menge.", variant: "destructive" });
      return;
    }
    if (qty > selectedProduct.stock) {
      if (!confirm(`Die Menge überschreitet den aktuellen Bestand (${selectedProduct.stock}). Trotzdem buchen?`)) {
        return;
      }
    }

    dispatch({ 
      type: "WITHDRAWAL", 
      productId: selectedProduct.id, 
      quantity: qty, 
      note: note || "Eigenentnahme" 
    });

    toast({ title: "Gebucht", description: `${qty}x ${selectedProduct.name} entnommen.` });
    setSelectedProduct(null);
    setQuantity("");
    setNote("");
  };

  return (
    <Layout title="Eigenentnahme">
      <div className="flex flex-col h-full gap-6 max-w-[1200px] mx-auto pb-24 px-4 mt-4">
        
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input 
            placeholder="Artikel suchen..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 glass-lg border-white/10 h-14 text-lg rounded-2xl focus-visible:ring-primary/50 text-white"
          />
        </div>

        <ScrollArea className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-8">
            {filteredProducts.map((product) => (
              <Card 
                key={product.id} 
                className="glass border-white/5 hover:bg-white/5 cursor-pointer transition-all rounded-[16px]"
                onClick={() => setSelectedProduct(product)}
              >
                <div className="p-4 flex flex-col justify-between h-full gap-3">
                  <div>
                    <h3 className="font-bold text-white line-clamp-2">{product.name}</h3>
                    <p className="text-xs text-gray-400 uppercase mt-1">{product.category}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="font-bold text-primary">{product.stock} <span className="text-xs text-gray-500">{product.unit || "Stk"}</span></span>
                    <Button size="sm" variant="secondary" className="rounded-xl h-8">Entnehmen</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </ScrollArea>

        <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
          <DialogContent className="max-w-[400px] rounded-[32px] glass-lg border-white/10 p-6 bg-black/90 backdrop-blur-xl">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-2xl font-black text-white flex items-center gap-2">
                <PackageMinus className="w-6 h-6 text-orange-400" />
                Eigenentnahme
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4 py-2">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-sm text-gray-400">Artikel</div>
                <div className="font-bold text-lg text-white">{selectedProduct?.name}</div>
                <div className="text-sm text-gray-400 mt-1">Aktueller Bestand: <span className="text-white font-bold">{selectedProduct?.stock} {selectedProduct?.unit}</span></div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-400">Menge ({selectedProduct?.unit})</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="h-14 glass text-xl font-bold rounded-xl"
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-400">Notiz (Optional)</Label>
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Zweck der Entnahme..."
                  className="h-14 glass text-base rounded-xl"
                />
              </div>
            </div>

            <DialogFooter>
              <Button 
                className="w-full h-14 rounded-xl text-lg font-bold bg-orange-500 hover:bg-orange-400 text-white"
                onClick={handleWithdrawal}
              >
                Buchen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </Layout>
  );
}

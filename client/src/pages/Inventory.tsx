import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Save, PackageCheck } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Inventory() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  
  // Local state for stock adjustments before saving
  const [stocks, setStocks] = useState<Record<string, string>>({});

  const handleStockChange = (id: string, val: string) => {
    setStocks(prev => ({ ...prev, [id]: val }));
  };

  const saveStock = (id: string) => {
    const val = stocks[id];
    if (val !== undefined && val !== "") {
      const num = parseInt(val, 10);
      if (!isNaN(num) && num >= 0) {
        dispatch({ type: "UPDATE_INVENTORY", productId: id, newStock: num });
        toast({ title: "Gespeichert", description: "Bestand wurde aktualisiert." });
        // Clear local state after save
        setStocks(prev => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    }
  };

  const filteredProducts = state.products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout title="Inventur">
      <div className="p-4 space-y-4 animate-in fade-in">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            className="pl-9 bg-card border-border/50 shadow-sm" 
            placeholder="Artikel suchen..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          {filteredProducts.map(product => {
            const isChanged = stocks[product.id] !== undefined && stocks[product.id] !== product.stock.toString();
            const currentVal = stocks[product.id] ?? product.stock.toString();
            const difference = isChanged ? parseInt(currentVal || "0") - product.stock : 0;

            return (
              <Card key={product.id} className="overflow-hidden shadow-sm border-border/50">
                <CardContent className="p-3 flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg ${product.color} flex items-center justify-center shrink-0`}>
                    <PackageCheck className="h-6 w-6" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{product.name}</div>
                    <div className="text-xs text-muted-foreground flex gap-2">
                      <span>{product.category}</span>
                      <span>•</span>
                      <span>Soll: {product.stock}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex flex-col items-end">
                      <Input 
                        type="number" 
                        className={`w-16 h-8 text-center px-1 ${isChanged ? 'border-primary' : ''}`}
                        value={currentVal}
                        onChange={(e) => handleStockChange(product.id, e.target.value)}
                      />
                      {isChanged && difference !== 0 && (
                        <span className={`text-[10px] mt-1 font-medium ${difference > 0 ? 'text-emerald-600' : 'text-destructive'}`}>
                          {difference > 0 ? '+' : ''}{difference} Diff.
                        </span>
                      )}
                    </div>
                    {isChanged && (
                      <Button size="icon" className="h-8 w-8 rounded-full" onClick={() => saveStock(product.id)}>
                        <Save className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}

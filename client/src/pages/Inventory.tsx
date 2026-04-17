import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Save, PackageCheck, AlertCircle, ArrowRightLeft } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Inventory() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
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
      <div className="p-4 space-y-6 animate-fadeInUp pb-32 max-w-4xl mx-auto">
        
        {/* Header Info */}
        <div className="mb-2">
          <h2 className="text-3xl font-black text-white tracking-tight mb-2">Bestandskorrektur</h2>
          <p className="text-sm text-gray-400 font-medium">Trage hier den tatsächlichen Bestand ein, wenn er vom System abweicht.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
          <Input 
            className="pl-14 h-16 glass border-white/10 text-white rounded-2xl text-lg shadow-xl shadow-black/20 focus-visible:ring-primary/50" 
            placeholder="Artikel suchen..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* List Header */}
        <div className="flex justify-between px-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
          <span>Artikel</span>
          <span className="mr-6">Ist-Bestand</span>
        </div>

        {/* Inventory List */}
        <div className="space-y-4 animate-stagger">
          {filteredProducts.map(product => {
            const isChanged = stocks[product.id] !== undefined && stocks[product.id] !== product.stock.toString();
            const currentVal = stocks[product.id] ?? product.stock.toString();
            const difference = isChanged ? parseInt(currentVal || "0") - product.stock : 0;

            return (
              <Card key={product.id} className={`glass-lg overflow-hidden transition-all duration-300 rounded-3xl p-1 ${isChanged ? 'border-primary/50 bg-primary/5 shadow-[0_0_20px_rgba(var(--primary),0.15)]' : 'border-white/5 hover:border-white/20'}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    
                    {/* Icon/Color Indicator */}
                    <div className={`w-16 h-16 rounded-2xl ${product.color} flex flex-col items-center justify-center shrink-0 bg-opacity-80 backdrop-blur-md shadow-inner border border-white/10`}>
                      <span className="font-black text-2xl leading-none">{product.name.charAt(0)}</span>
                    </div>
                    
                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-lg text-white truncate mb-1">{product.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md bg-white/10 text-gray-300">{product.category}</span>
                        {product.stock < 10 && (
                          <span className="text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2 py-1 rounded-md shadow-inner">
                            <AlertCircle className="w-3 h-3" /> Knapp
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stock Input Area */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex flex-col items-end">
                        <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1.5 font-bold">Soll: {product.stock}</div>
                        <div className="flex items-center gap-2">
                          <Input 
                            type="number" 
                            className={`w-20 h-14 text-center text-2xl font-black glass rounded-2xl transition-colors shadow-inner ${
                              isChanged ? 'border-primary text-primary ring-2 ring-primary/20' : 'border-white/10 text-white focus-visible:ring-white/20'
                            }`}
                            value={currentVal}
                            onChange={(e) => handleStockChange(product.id, e.target.value)}
                            onFocus={(e) => e.target.select()}
                          />
                        </div>
                      </div>

                      {/* Save Button (only visible if changed) */}
                      <div className="w-14 h-14 flex items-center justify-center">
                        {isChanged ? (
                          <Button 
                            size="icon" 
                            className="h-14 w-14 rounded-2xl bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(var(--primary),0.4)] animate-scaleIn border-none" 
                            onClick={() => saveStock(product.id)}
                          >
                            <Save className="h-6 w-6 text-white" />
                          </Button>
                        ) : (
                          <div className="h-14 w-14 rounded-2xl glass border-white/5 flex items-center justify-center opacity-30 shadow-inner">
                            <ArrowRightLeft className="h-5 w-5 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Difference Indicator */}
                  {isChanged && difference !== 0 && (
                    <div className="mt-4 pt-3 border-t border-white/5 flex justify-end">
                      <div className={`text-xs font-bold px-4 py-1.5 rounded-xl flex items-center gap-2 uppercase tracking-wider ${
                        difference > 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                        {difference > 0 ? 'Überbestand:' : 'Fehlbestand:'} 
                        {difference > 0 ? '+' : ''}{difference} Stück
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {filteredProducts.length === 0 && (
            <div className="text-center p-16 glass-lg rounded-3xl border border-white/5 flex flex-col items-center justify-center mt-8">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4 shadow-inner">
                <PackageCheck className="w-10 h-10 text-white/40" />
              </div>
              <p className="font-bold text-lg text-white mb-2">Keine Artikel</p>
              <p className="text-sm text-gray-400 font-medium">Versuche einen anderen Suchbegriff.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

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
      <div className="p-4 space-y-6 animate-fadeInUp pb-24 max-w-4xl mx-auto">
        
        {/* Header Info */}
        <div className="mb-2">
          <h2 className="text-xl font-bold text-white mb-1">Bestandskorrektur</h2>
          <p className="text-sm text-gray-400">Trage hier den tatsächlichen Bestand ein, wenn er vom System abweicht.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input 
            className="pl-12 h-14 glass border-white/10 text-white rounded-xl text-lg shadow-xl shadow-black/20 focus-visible:ring-purple-500" 
            placeholder="Artikel suchen..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* List Header */}
        <div className="flex justify-between px-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
          <span>Artikel</span>
          <span className="mr-8">Ist-Bestand</span>
        </div>

        {/* Inventory List */}
        <div className="space-y-3 animate-stagger">
          {filteredProducts.map(product => {
            const isChanged = stocks[product.id] !== undefined && stocks[product.id] !== product.stock.toString();
            const currentVal = stocks[product.id] ?? product.stock.toString();
            const difference = isChanged ? parseInt(currentVal || "0") - product.stock : 0;

            return (
              <Card key={product.id} className={`glass-sm overflow-hidden transition-all duration-300 ${isChanged ? 'border-purple-500/50 bg-purple-500/5 shadow-lg shadow-purple-500/10' : 'border-white/5 hover:border-white/20'}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    
                    {/* Icon/Color Indicator */}
                    <div className={`w-14 h-14 rounded-xl ${product.color} flex flex-col items-center justify-center shrink-0 bg-opacity-80 backdrop-blur-md shadow-inner`}>
                      <span className="font-black text-xl leading-none">{product.name.charAt(0)}</span>
                    </div>
                    
                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-base text-white truncate">{product.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 rounded-md bg-white/10 text-gray-300">{product.category}</span>
                        {product.stock < 10 && (
                          <span className="text-[10px] flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md">
                            <AlertCircle className="w-3 h-3" /> Knapp
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stock Input Area */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex flex-col items-end">
                        <div className="text-[10px] text-gray-500 mb-1 font-medium">Soll: {product.stock}</div>
                        <div className="flex items-center gap-2">
                          <Input 
                            type="number" 
                            className={`w-20 h-12 text-center text-xl font-bold glass rounded-xl transition-colors ${
                              isChanged ? 'border-purple-500 text-purple-300' : 'border-white/15 text-white'
                            }`}
                            value={currentVal}
                            onChange={(e) => handleStockChange(product.id, e.target.value)}
                            onFocus={(e) => e.target.select()}
                          />
                        </div>
                      </div>

                      {/* Save Button (only visible if changed) */}
                      <div className="w-12 h-12 flex items-center justify-center">
                        {isChanged ? (
                          <Button 
                            size="icon" 
                            className="h-12 w-12 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-lg shadow-purple-500/30 animate-scaleIn border-none" 
                            onClick={() => saveStock(product.id)}
                          >
                            <Save className="h-5 w-5 text-white" />
                          </Button>
                        ) : (
                          <div className="h-12 w-12 rounded-xl glass border-white/5 flex items-center justify-center opacity-50">
                            <ArrowRightLeft className="h-4 w-4 text-gray-500" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Difference Indicator */}
                  {isChanged && difference !== 0 && (
                    <div className="mt-3 pt-3 border-t border-white/5 flex justify-end">
                      <div className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                        difference > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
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
            <div className="text-center p-12 text-gray-500 flex flex-col items-center">
              <PackageCheck className="w-12 h-12 mb-4 opacity-20" />
              <p>Keine Artikel gefunden.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

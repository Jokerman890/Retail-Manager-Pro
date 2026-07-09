import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Search, ShoppingBag, Plus, Minus, CreditCard, ChevronRight, ShoppingCart, Package, Coffee, Wheat, Candy, Droplets, Cheese } from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function Shop() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Alle");
  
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

  const total = state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const addToCart = (product: Product) => {
    dispatch({ type: "ADD_TO_CART", product, amount: 1 });
    toast({
      title: "Zum Warenkorb hinzugefügt",
      description: `${product.name} wurde in den Warenkorb gelegt.`,
    });
  };

  return (
    <Layout title="Shop">
      <div className="flex flex-col h-full gap-6 max-w-[1200px] mx-auto pb-24 px-4">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mt-4 animate-fadeInDown">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors duration-300" />
            <Input 
              placeholder="Artikel suchen..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 glass-lg border-white/10 h-14 text-lg rounded-2xl shadow-xl focus-visible:ring-primary/50 text-white placeholder:text-gray-500 transition-all duration-500 hover:border-white/20 focus:scale-[1.02]"
            />
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="glass-lg border-white/10 px-6 py-3 rounded-2xl flex items-center gap-3 hover:border-white/20 transition-all duration-300">
              <ShoppingBag className="w-5 h-5 text-primary wiggle" />
              <span className="font-bold text-white">
                {state.cart.reduce((sum, item) => sum + item.quantity, 0)} Artikel
              </span>
              <span className="text-gray-400 font-medium">|</span>
              <span className="font-black text-white">€{total.toFixed(2)}</span>
            </div>
            <Button 
              className="h-14 px-6 rounded-2xl font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(var(--primary),0.4)] border-none hover:scale-105 hover:shadow-[0_0_30px_rgba(var(--primary),0.6)] transition-all duration-300 active:scale-95 group"
              onClick={() => {
                // Navigate to cart or open cart modal
                window.location.href = "/pos";
              }}
            >
              Zum Warenkorb
              <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </div>
        </div>

        {/* Category Filter */}
        <ScrollArea className="w-full whitespace-nowrap pb-2 animate-fadeInDown" style={{animationDelay: '0.1s', animationFillMode: 'both'}}>
          <div className="flex w-max space-x-2 p-1">
            {categories.map(category => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                onClick={() => setActiveCategory(category)}
                className={`rounded-xl h-10 px-5 text-sm font-bold transition-all duration-300 ${
                  activeCategory === category 
                    ? "bg-primary text-white shadow-[0_0_15px_rgba(var(--primary),0.4)] border-none scale-105" 
                    : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:scale-105"
                }`}
              >
                {category}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
        
        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto">
          <motion.div 
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pb-8 animate-stagger pt-2"
            layout
          >
            <AnimatePresence>
              {filteredProducts.map((product) => {
                const colorMap: Record<string, { bg: string; text: string; glow: string }> = {
                  "bg-emerald-100 text-emerald-700": { bg: "bg-emerald-500/20", text: "text-emerald-400", glow: "hover:shadow-[0_10px_40px_rgba(16,185,129,0.2)] hover:border-emerald-500/30" },
                  "bg-amber-100 text-amber-700":   { bg: "bg-amber-500/20",  text: "text-amber-400",  glow: "hover:shadow-[0_10px_40px_rgba(245,158,11,0.2)] hover:border-amber-500/30" },
                  "bg-orange-100 text-orange-700": { bg: "bg-orange-500/20", text: "text-orange-400", glow: "hover:shadow-[0_10px_40px_rgba(249,115,22,0.2)] hover:border-orange-500/30" },
                  "bg-red-100 text-red-700":       { bg: "bg-red-500/20",    text: "text-red-400",    glow: "hover:shadow-[0_10px_40px_rgba(239,68,68,0.2)] hover:border-red-500/30" },
                  "bg-blue-100 text-blue-700":     { bg: "bg-blue-500/20",   text: "text-blue-400",   glow: "hover:shadow-[0_10px_40px_rgba(59,130,246,0.2)] hover:border-blue-500/30" },
                  "bg-yellow-100 text-yellow-700": { bg: "bg-yellow-500/20", text: "text-yellow-400", glow: "hover:shadow-[0_10px_40px_rgba(234,179,8,0.2)] hover:border-yellow-500/30" },
                  "bg-purple-100 text-purple-700": { bg: "bg-purple-500/20", text: "text-purple-400", glow: "hover:shadow-[0_10px_40px_rgba(168,85,247,0.2)] hover:border-purple-500/30" },
                  "bg-pink-100 text-pink-700":     { bg: "bg-pink-500/20",   text: "text-pink-400",   glow: "hover:shadow-[0_10px_40px_rgba(236,72,153,0.2)] hover:border-pink-500/30" },
                };
                const colors = colorMap[product.color] ?? { bg: "bg-primary/20", text: "text-primary", glow: "hover:shadow-[0_10px_40px_rgba(59,130,246,0.2)] hover:border-primary/30" };

                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8, filter: "blur(5px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.8, filter: "blur(5px)" }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Card
                      data-testid={`card-product-${product.id}`}
                      className={`glass-lg border-white/8 overflow-hidden relative group rounded-3xl p-1 cursor-pointer active:scale-[0.97] transition-all duration-500 hover:-translate-y-1 ${colors.glow}`}
                      onClick={() => addToCart(product)}
                    >
                      <div className={`absolute -top-6 -right-6 ${colors.bg} w-24 h-24 rounded-full blur-2xl opacity-40 group-hover:opacity-90 group-hover:scale-150 transition-all duration-700`} />

                      <CardContent className="p-5 relative z-10">
                        <div className={`w-12 h-12 rounded-2xl ${colors.bg} flex items-center justify-center mb-4 shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500`}>
                          <Package className={`h-6 w-6 ${colors.text}`} />
                        </div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 truncate">
                          {product.category}
                        </div>
                        <div className="font-bold text-sm text-white leading-tight line-clamp-2 mb-3 min-h-[2.5rem]">
                          {product.name}
                        </div>
                        <div className="flex items-end justify-between">
                          <div>
                            <div className={`text-2xl font-black ${colors.text} tracking-tighter`}>
                              €{product.price.toFixed(2)}
                            </div>
                            <div className="text-[10px] font-medium text-gray-500">
                              {product.unit !== "Stk" ? `pro ${product.unit}` : "pro Stk."}
                            </div>
                          </div>
                          <div className={`w-9 h-9 rounded-full ${colors.bg} flex items-center justify-center ${colors.text} group-hover:scale-110 transition-all duration-300 shadow-inner`}>
                            <Plus className="w-4 h-4" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            
            {filteredProducts.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full py-20 text-center"
              >
                <div className="w-24 h-24 rounded-full glass border-white/10 flex items-center justify-center mx-auto mb-6">
                  <Search className="w-10 h-10 text-gray-500" />
                </div>
                <h3 className="text-2xl font-black text-white mb-2">Keine Artikel gefunden</h3>
                <p className="text-gray-400 text-lg">Versuche einen anderen Suchbegriff oder eine andere Kategorie.</p>
              </motion.div>
            )}
          </motion.div>
        </div>
        
      </div>
    </Layout>
  );
}

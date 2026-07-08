import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Search, ShoppingBag, Plus, Minus, CreditCard, ChevronRight } from "lucide-react";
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
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mt-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input 
              placeholder="Artikel suchen..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 glass-lg border-white/10 h-14 text-lg rounded-2xl shadow-xl focus-visible:ring-primary/50 text-white placeholder:text-gray-500 transition-all"
            />
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="glass-lg border-white/10 px-6 py-3 rounded-2xl flex items-center gap-3">
              <ShoppingBag className="w-5 h-5 text-primary" />
              <span className="font-bold text-white">
                {state.cart.reduce((sum, item) => sum + item.quantity, 0)} Artikel
              </span>
              <span className="text-gray-400 font-medium">|</span>
              <span className="font-black text-white">€{total.toFixed(2)}</span>
            </div>
            <Button 
              className="h-14 px-6 rounded-2xl font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(var(--primary),0.4)] border-none"
              onClick={() => {
                // Navigate to cart or open cart modal
                window.location.href = "/pos";
              }}
            >
              Zum Warenkorb
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Category Filter */}
        <ScrollArea className="w-full whitespace-nowrap pb-2">
          <div className="flex w-max space-x-2 p-1">
            {categories.map(category => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                onClick={() => setActiveCategory(category)}
                className={`rounded-xl h-10 px-5 text-sm font-bold transition-all ${
                  activeCategory === category 
                    ? "bg-primary text-white shadow-[0_0_15px_rgba(var(--primary),0.4)] border-none" 
                    : "glass border-white/10 text-gray-400 hover:text-white hover:bg-white/10"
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
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 pb-8"
            layout
          >
            <AnimatePresence>
              {filteredProducts.map((product) => (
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
                    className="glass-lg border-white/5 overflow-hidden group hover:bg-white/5 transition-all duration-300 rounded-[16px] flex flex-col h-full cursor-pointer"
                    onClick={() => addToCart(product)}
                  >
                    <div className={`h-24 ${product.color} flex flex-col justify-center items-center p-3 text-center bg-opacity-80 backdrop-blur-md relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent opacity-50"></div>
                      <span className="font-bold text-sm leading-tight line-clamp-2 relative z-10 text-shadow-sm text-white drop-shadow-md">
                        {product.name}
                      </span>
                    </div>
                    <CardContent className="p-3 flex-1 flex flex-col justify-between gap-2">
                      <div className="text-center">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 truncate">
                          {product.category}
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="font-black text-white text-lg">€{product.price.toFixed(2)}</span>
                          <span className="text-[10px] font-medium text-gray-500">
                            {product.unit !== "Stk" ? `pro ${product.unit}` : "Stk."}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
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

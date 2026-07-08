import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Users, Package, Wallet, CalendarClock, AlertCircle, ShoppingBag, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { state } = useStore();
  const [, setLocation] = useLocation();

  // Valid sales only for stats
  const activeSales = state.sales.filter(s => s.status !== "cancelled");
  const totalSalesValue = activeSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalSalesCount = activeSales.length;
  
  const totalDebt = state.debtors.reduce((sum, debtor) => sum + debtor.balance, 0);
  const lowStockItems = state.products.filter(p => p.stock < 10).length;

  return (
    <Layout title="Übersicht">
      <div className="p-4 space-y-6 max-w-4xl mx-auto pb-32">
        
        <div className="mb-2 mt-2">
          <h2 className="text-3xl font-black text-white tracking-tight mb-2">Hallo! 👋</h2>
          <p className="text-sm font-medium text-gray-400">Hier ist deine aktuelle Geschäftsübersicht.</p>
        </div>

        {/* Primary Stats */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 20 }}
            whileTap={{ scale: 0.95 }}
          >
            <Card className="glass-lg border-white/5 overflow-hidden group cursor-pointer hover:bg-white/5 transition-all rounded-[32px] p-1 h-full" onClick={() => setLocation("/traceability")}>
              <div className="h-full rounded-[28px] bg-gradient-to-br from-emerald-500/20 to-transparent p-5 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-4 -mt-4"></div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                  </div>
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Umsatz</span>
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-black text-white tracking-tighter mb-1">
                    €{totalSalesValue.toFixed(2)}
                  </div>
                  <div className="text-sm font-medium text-emerald-400 flex items-center gap-1">
                    {totalSalesCount} Verkäufe
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 20 }}
            whileTap={{ scale: 0.95 }}
          >
            <Card className="glass-lg border-white/5 overflow-hidden group cursor-pointer hover:bg-white/5 transition-all rounded-[32px] p-1 h-full" onClick={() => setLocation("/debtors")}>
              <div className="h-full rounded-[28px] bg-gradient-to-br from-orange-500/20 to-transparent p-5 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-4 -mt-4"></div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-orange-500/20 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-orange-400" />
                  </div>
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Offen</span>
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-black text-white tracking-tighter mb-1">
                    €{totalDebt.toFixed(2)}
                  </div>
                  <div className="text-sm font-medium text-orange-400 flex items-center gap-1">
                    {state.debtors.filter(d => d.balance > 0).length} Kunden
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            whileTap={{ scale: 0.95 }}
          >
            <Card className="glass border-white/5 rounded-3xl p-4 cursor-pointer hover:bg-white/5 transition-colors h-full" onClick={() => setLocation("/inventory")}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Lagerwarnungen</span>
                <Package className="w-4 h-4 text-red-400" />
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-black text-white">{lowStockItems}</span>
                <span className="text-sm font-medium text-gray-500 mb-1">Artikel</span>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, type: "spring" }}
            whileTap={{ scale: 0.95 }}
          >
            <Card className="glass border-white/5 rounded-3xl p-4 cursor-pointer hover:bg-white/5 transition-colors h-full" onClick={() => setLocation("/debtors")}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kunden</span>
                <Users className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-black text-white">{state.debtors.length}</span>
                <span className="text-sm font-medium text-gray-500 mb-1">Gesamt</span>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Quick Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
            whileTap={{ scale: 0.95 }}
          >
            <Card className="glass-sm border-white/5 cursor-pointer hover:bg-white/10 transition-all active:scale-95" onClick={() => setLocation("/pos")}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-bold text-white text-lg">Kasse</span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-500" />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, type: "spring" }}
            whileTap={{ scale: 0.95 }}
          >
            <Card className="glass-sm border-white/5 cursor-pointer hover:bg-white/10 transition-all active:scale-95" onClick={() => setLocation("/traceability")}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <History className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="font-bold text-white text-lg">Rückverfolgung</span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-500" />
              </CardContent>
            </Card>
          </motion.div>
        </div>

      </div>
    </Layout>
  );
}

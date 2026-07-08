import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Users, Package, Wallet, History, ShoppingCart, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, subDays, startOfDay, isSameDay } from "date-fns";
import { de } from "date-fns/locale";

export default function Dashboard() {
  const { state } = useStore();
  const [, setLocation] = useLocation();

  // Valid sales only for stats
  const activeSales = state.sales.filter(s => s.status !== "cancelled");
  const totalSalesValue = activeSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalSalesCount = activeSales.length;
  
  const totalDebt = state.debtors.reduce((sum, debtor) => sum + debtor.balance, 0);
  const lowStockItems = state.products.filter(p => p.stock < 10).length;

  // Generate chart data for the last 7 days
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    const daySales = activeSales.filter(sale => isSameDay(new Date(sale.date), d));
    const revenue = daySales.reduce((sum, sale) => sum + sale.total, 0);
    return {
      name: format(d, "EEE", { locale: de }),
      revenue,
      date: format(d, "dd.MM")
    };
  });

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

        {/* Chart Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
        >
          <Card className="glass border-white/5 rounded-3xl p-4 cursor-pointer hover:bg-white/5 transition-colors overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Umsatz der letzten 7 Tage</span>
            </div>
            <div className="h-[180px] w-full -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 'bold' }} 
                    dy={10}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="glass-lg bg-black/60 border border-white/10 rounded-2xl p-3 shadow-2xl">
                            <p className="text-xs text-gray-400 font-bold uppercase mb-1">{payload[0].payload.date}</p>
                            <p className="text-xl font-black text-white">€{Number(payload[0].value).toFixed(2)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="var(--primary)" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, type: "spring" }}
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

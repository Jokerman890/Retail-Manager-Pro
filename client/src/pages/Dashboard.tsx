import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Users, Package, Wallet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { state } = useStore();

  const totalSalesValue = state.sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalDebt = state.debtors.reduce((sum, debtor) => sum + debtor.balance, 0);
  const lowStockItems = state.products.filter(p => p.stock < 10).length;

  const salesByDate = state.sales.reduce((acc, sale) => {
    const date = new Date(sale.date).toLocaleDateString('de-DE', { weekday: 'short' });
    acc[date] = (acc[date] || 0) + sale.total;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(salesByDate).map(([name, total]) => ({
    name,
    total
  })).slice(0, 7);

  return (
    <Layout title="Dashboard">
      <div className="p-4 space-y-4 animate-fadeInUp pb-24">
        
        <div className="grid grid-cols-2 gap-4">
          <Card className="glass-lg border-white/15 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="p-4 pb-2 relative z-10">
              <CardTitle className="text-xs font-medium text-gray-300 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-purple-400" /> Umsatz gesamt
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 relative z-10">
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                €{totalSalesValue.toFixed(2)}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-lg border-white/15 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="p-4 pb-2 relative z-10">
              <CardTitle className="text-xs font-medium text-gray-300 flex items-center gap-2">
                <Wallet className="h-4 w-4 text-red-400" /> Offene Posten
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 relative z-10">
              <div className="text-2xl font-bold text-red-400">
                €{totalDebt.toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-4 animate-stagger">
           <Card className="glass-lg border-white/15 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="p-4 pb-2 relative z-10">
              <CardTitle className="text-xs font-medium text-gray-300 flex items-center gap-2">
                <Package className="h-4 w-4 text-amber-400" /> Fast leer
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 relative z-10">
              <div className="text-xl font-bold text-amber-400">{lowStockItems}</div>
            </CardContent>
          </Card>

          <Card className="glass-lg border-white/15 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardHeader className="p-4 pb-2 relative z-10">
              <CardTitle className="text-xs font-medium text-gray-300 flex items-center gap-2">
                <Users className="h-4 w-4 text-cyan-400" /> Kunden
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 relative z-10">
              <div className="text-xl font-bold text-cyan-400">{state.debtors.length}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="glass-lg border-white/15 mt-6">
          <CardHeader>
            <CardTitle className="text-sm text-gray-200">Umsatz der letzten Tage</CardTitle>
          </CardHeader>
          <CardContent className="pl-0 pr-4">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} stroke="rgba(255,255,255,0.2)" />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} stroke="rgba(255,255,255,0.2)" tickFormatter={(value) => `€${value}`} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(30,27,75,0.8)', backdropFilter: 'blur(10px)' }}
                  />
                  <Bar dataKey="total" fill="url(#gradientBar)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="gradientBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

      </div>
    </Layout>
  );
}

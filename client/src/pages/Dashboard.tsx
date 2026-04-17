import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Users, Package, Wallet, CalendarClock, AlertCircle, ShoppingBag } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { state } = useStore();
  const [, setLocation] = useLocation();

  // Mocking today's date for sales (in a real app we'd compare dates)
  const todaySales = state.sales; // Assuming all mock sales are today for the prototype
  const totalSalesValue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const totalSalesCount = todaySales.length;
  
  const totalDebt = state.debtors.reduce((sum, debtor) => sum + debtor.balance, 0);
  const lowStockItems = state.products.filter(p => p.stock < 10).length;

  // Mocking due/overdue
  const overdueDebts = state.debtors.filter((_, i) => i % 4 === 0 && state.debtors[i].balance > 0).length;
  const dueTodayDebts = state.debtors.filter((_, i) => i % 4 === 1 && state.debtors[i].balance > 0).length;

  return (
    <Layout title="Übersicht">
      <div className="p-4 space-y-6 animate-fadeInUp pb-32 max-w-4xl mx-auto">
        
        <div className="mb-2 mt-2">
          <h2 className="text-3xl font-black text-white tracking-tight mb-2">Hallo! 👋</h2>
          <p className="text-sm font-medium text-gray-400">Hier ist deine aktuelle Geschäftsübersicht.</p>
        </div>

        {/* DRINGEND SECTION */}
        {(overdueDebts > 0 || dueTodayDebts > 0 || lowStockItems > 0) && (
          <div className="mb-6 space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Achtung</h3>
            <div className="grid grid-cols-1 gap-4 animate-stagger">
              {overdueDebts > 0 && (
                <Card className="glass-lg border-red-500/30 cursor-pointer hover:bg-red-500/10 active:scale-[0.98] transition-all duration-200 rounded-3xl overflow-hidden p-1 shadow-[0_0_20px_rgba(239,68,68,0.15)]" onClick={() => setLocation('/debtors')}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-red-500/20 flex items-center justify-center shrink-0 shadow-inner">
                        <AlertCircle className="h-6 w-6 text-red-500" />
                      </div>
                      <div>
                        <div className="font-bold text-lg text-white mb-0.5">{overdueDebts} überfällige Schulden</div>
                        <div className="text-xs font-medium text-red-400">Bitte Kunden kontaktieren</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {dueTodayDebts > 0 && (
                <Card className="glass-lg border-orange-500/30 cursor-pointer hover:bg-orange-500/10 active:scale-[0.98] transition-all duration-200 rounded-3xl overflow-hidden p-1 shadow-[0_0_20px_rgba(249,115,22,0.15)]" onClick={() => setLocation('/debtors')}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-orange-500/20 flex items-center justify-center shrink-0 shadow-inner">
                        <CalendarClock className="h-6 w-6 text-orange-400" />
                      </div>
                      <div>
                        <div className="font-bold text-lg text-white mb-0.5">{dueTodayDebts} heute fällige Zahlungen</div>
                        <div className="text-xs font-medium text-orange-400">Erinnerungen prüfen</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {lowStockItems > 0 && (
                <Card className="glass-lg border-amber-500/30 cursor-pointer hover:bg-amber-500/10 active:scale-[0.98] transition-all duration-200 rounded-3xl overflow-hidden p-1 shadow-[0_0_20px_rgba(245,158,11,0.15)]" onClick={() => setLocation('/inventory')}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center shrink-0 shadow-inner">
                        <Package className="h-6 w-6 text-amber-500" />
                      </div>
                      <div>
                        <div className="font-bold text-lg text-white mb-0.5">{lowStockItems} Produkte fast leer</div>
                        <div className="text-xs font-medium text-amber-400">Bestand auffüllen</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* KPIs */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Heute</h3>
          <div className="grid grid-cols-2 gap-4 animate-stagger">
            <Card className="glass-lg border-primary/20 overflow-hidden relative group rounded-3xl p-1">
              <div className="absolute -top-6 -right-6 bg-primary/20 w-24 h-24 rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-5 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 shadow-inner">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Umsatz</div>
                <div className="text-3xl font-black bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent tracking-tighter">
                  €{totalSalesValue.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-lg border-blue-500/20 overflow-hidden relative group rounded-3xl p-1">
              <div className="absolute -top-6 -right-6 bg-blue-500/20 w-24 h-24 rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-5 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-4 shadow-inner">
                  <ShoppingBag className="h-5 w-5 text-blue-400" />
                </div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Verkäufe</div>
                <div className="text-3xl font-black text-blue-400 tracking-tighter">
                  {totalSalesCount}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Allgemein</h3>
          <div className="grid grid-cols-2 gap-4 animate-stagger">
            <Card className="glass-lg border-red-500/20 overflow-hidden relative group rounded-3xl p-1 cursor-pointer active:scale-[0.98] transition-all" onClick={() => setLocation('/debtors')}>
              <div className="absolute -top-6 -right-6 bg-red-500/20 w-24 h-24 rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-5 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-red-500/20 flex items-center justify-center mb-4 shadow-inner">
                  <Wallet className="h-5 w-5 text-red-400" />
                </div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Offene Schulden</div>
                <div className="text-3xl font-black text-red-400 tracking-tighter">
                  €{totalDebt.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-lg border-emerald-500/20 overflow-hidden relative group rounded-3xl p-1 cursor-pointer active:scale-[0.98] transition-all" onClick={() => setLocation('/debtors')}>
              <div className="absolute -top-6 -right-6 bg-emerald-500/20 w-24 h-24 rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-5 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-4 shadow-inner">
                  <Users className="h-5 w-5 text-emerald-400" />
                </div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Kunden</div>
                <div className="text-3xl font-black text-emerald-400 tracking-tighter">
                  {state.debtors.length}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>
    </Layout>
  );
}

import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Users, Package, Wallet, CalendarAlert, AlertCircle, ShoppingBag } from "lucide-react";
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
      <div className="p-4 space-y-4 animate-fadeInUp pb-24 max-w-4xl mx-auto">
        
        <div className="mb-2">
          <h2 className="text-xl font-bold text-white mb-1">Hallo! 👋</h2>
          <p className="text-sm text-gray-400">Hier ist deine aktuelle Geschäftsübersicht.</p>
        </div>

        {/* DRINGEND SECTION */}
        {(overdueDebts > 0 || dueTodayDebts > 0 || lowStockItems > 0) && (
          <div className="mb-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Achtung</h3>
            <div className="grid grid-cols-1 gap-3 animate-stagger">
              {overdueDebts > 0 && (
                <Card className="glass-sm border-red-500/30 cursor-pointer hover:bg-red-500/10 transition-colors" onClick={() => setLocation('/debtors')}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                        <AlertCircle className="h-5 w-5 text-red-500" />
                      </div>
                      <div>
                        <div className="font-bold text-white">{overdueDebts} überfällige Schulden</div>
                        <div className="text-xs text-red-400">Bitte Kunden kontaktieren</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {dueTodayDebts > 0 && (
                <Card className="glass-sm border-orange-500/30 cursor-pointer hover:bg-orange-500/10 transition-colors" onClick={() => setLocation('/debtors')}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0">
                        <CalendarAlert className="h-5 w-5 text-orange-400" />
                      </div>
                      <div>
                        <div className="font-bold text-white">{dueTodayDebts} heute fällige Zahlungen</div>
                        <div className="text-xs text-orange-400">Erinnerungen prüfen</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {lowStockItems > 0 && (
                <Card className="glass-sm border-amber-500/30 cursor-pointer hover:bg-amber-500/10 transition-colors" onClick={() => setLocation('/inventory')}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                        <Package className="h-5 w-5 text-amber-500" />
                      </div>
                      <div>
                        <div className="font-bold text-white">{lowStockItems} Produkte fast leer</div>
                        <div className="text-xs text-amber-400">Bestand auffüllen</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* KPIs */}
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Heute</h3>
          <div className="grid grid-cols-2 gap-3 animate-stagger">
            <Card className="glass-lg border-purple-500/20 overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardContent className="p-5 relative z-10">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center mb-3">
                  <TrendingUp className="h-4 w-4 text-purple-400" />
                </div>
                <div className="text-sm text-gray-400 font-medium mb-1">Umsatz</div>
                <div className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  €{totalSalesValue.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-lg border-blue-500/20 overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardContent className="p-5 relative z-10">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mb-3">
                  <ShoppingBag className="h-4 w-4 text-blue-400" />
                </div>
                <div className="text-sm text-gray-400 font-medium mb-1">Verkäufe</div>
                <div className="text-2xl font-black text-blue-400">
                  {totalSalesCount}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1 mt-6">Allgemein</h3>
          <div className="grid grid-cols-2 gap-3 animate-stagger">
            <Card className="glass-lg border-red-500/20 overflow-hidden relative group" onClick={() => setLocation('/debtors')}>
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardContent className="p-5 relative z-10">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center mb-3">
                  <Wallet className="h-4 w-4 text-red-400" />
                </div>
                <div className="text-sm text-gray-400 font-medium mb-1">Offene Schulden</div>
                <div className="text-2xl font-black text-red-400">
                  €{totalDebt.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-lg border-emerald-500/20 overflow-hidden relative group" onClick={() => setLocation('/debtors')}>
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardContent className="p-5 relative z-10">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center mb-3">
                  <Users className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="text-sm text-gray-400 font-medium mb-1">Kunden</div>
                <div className="text-2xl font-black text-emerald-400">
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

import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Users, Package, Wallet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { state } = useStore();

  // Calculate some stats
  const totalSalesValue = state.sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalDebt = state.debtors.reduce((sum, debtor) => sum + debtor.balance, 0);
  const lowStockItems = state.products.filter(p => p.stock < 10).length;

  // Format sales for chart
  const salesByDate = state.sales.reduce((acc, sale) => {
    const date = new Date(sale.date).toLocaleDateString('de-DE', { weekday: 'short' });
    acc[date] = (acc[date] || 0) + sale.total;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(salesByDate).map(([name, total]) => ({
    name,
    total
  })).slice(0, 7); // Last 7 days

  return (
    <Layout title="Dashboard">
      <div className="p-4 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-none shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium text-primary-foreground/80 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> Umsatz gesamt
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold">€{totalSalesValue.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-destructive/90 to-destructive text-destructive-foreground border-none shadow-md">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium text-destructive-foreground/80 flex items-center gap-2">
                <Wallet className="h-4 w-4" /> Offene Posten
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold">€{totalDebt.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-4">
           <Card className="shadow-sm">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                <Package className="h-4 w-4" /> Fast leer
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-xl font-bold text-amber-600">{lowStockItems} Artikel</div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" /> Kunden
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-xl font-bold">{state.debtors.length}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-sm mt-6 border-border/50">
          <CardHeader>
            <CardTitle className="text-sm">Umsatz der letzten Tage</CardTitle>
          </CardHeader>
          <CardContent className="pl-0 pr-4">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `€${value}`} />
                  <Tooltip 
                    cursor={{fill: 'var(--color-muted)'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="total" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

      </div>
    </Layout>
  );
}

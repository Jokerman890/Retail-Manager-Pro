import { cancellationBlock } from "@/lib/accounting";
import { Layout } from "@/components/Layout";
import { useStore, Sale, AuditEntry } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, ShoppingCart, Ban, CreditCard, Banknote, Package, Users, Eye } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Button } from "@/components/ui/button";

export default function Traceability() {
  const { state, dispatch } = useStore();
  const [activeTab, setActiveTab] = useState("sales");

  const formatDate = (isoStr: string) => {
    try {
      return format(new Date(isoStr), "dd.MM.yyyy HH:mm", { locale: de });
    } catch {
      return isoStr;
    }
  };

  const handleCancelSale = (saleId: string) => {
    const sale = state.sales.find(s => s.id === saleId);
    if (!sale) return;
    const reason = cancellationBlock(state, sale);
    if (reason) return alert(reason);
    if (confirm("Möchten Sie diesen Verkauf wirklich stornieren? Lagerbestand und zugehörige offene Forderung werden korrigiert.")) {
      dispatch({ type: "CANCEL_SALE", saleId });
    }
  };

  return (
    <Layout title="Rückverfolgung">
      <div className="flex flex-col h-full max-w-[1200px] mx-auto pb-24 px-4">
        
        <Tabs defaultValue="sales" className="mt-6 w-full" onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 glass rounded-2xl p-1">
            <TabsTrigger value="sales" className="rounded-xl font-bold">Verkäufe & Stornos</TabsTrigger>
            <TabsTrigger value="audit" className="rounded-xl font-bold">Audit Log</TabsTrigger>
          </TabsList>

          <TabsContent value="sales" className="mt-6">
            <ScrollArea className="h-[calc(100vh-250px)] pr-4">
              <div className="space-y-4 pb-8">
                {state.sales.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 font-medium">Keine Verkäufe gefunden.</div>
                ) : (
                  state.sales.map((sale) => (
                    <Card key={sale.id} className={`glass-lg border-white/5 overflow-hidden transition-all ${sale.status === 'cancelled' ? 'opacity-60' : ''}`}>
                      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${sale.status === 'cancelled' ? 'bg-red-500/20' : 'bg-primary/20'}`}>
                            {sale.status === 'cancelled' ? <Ban className="w-5 h-5 text-red-400" /> : <ShoppingCart className="w-5 h-5 text-primary" />}
                          </div>
                          <div>
                            <div className="font-bold text-white text-lg">
                              {sale.status === 'cancelled' ? 'Storniert' : 'Verkauf'}
                            </div>
                            <div className="text-xs text-gray-400">{formatDate(sale.date)}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-black text-2xl ${sale.status === 'cancelled' ? 'text-gray-500 line-through' : 'text-white'}`}>
                            €{sale.total.toFixed(2)}
                          </div>
                          <div className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center justify-end gap-1">
                            {sale.paymentMethod === 'Bar' ? <Banknote className="w-3 h-3"/> : <CreditCard className="w-3 h-3"/>}
                            {sale.paymentMethod}
                          </div>
                        </div>
                      </div>
                      <CardContent className="p-4 bg-black/20">
                        <div className="space-y-2">
                          {sale.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-sm">
                              <span className="text-gray-300">
                                <span className="font-bold mr-2">{item.quantity}{item.product.unit === 'Stk' || !item.product.unit ? 'x' : item.product.unit}</span>
                                {item.product.name}
                              </span>
                              <span className="font-bold text-gray-400">€{(item.product.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        
                        {sale.status !== 'cancelled' && (
                          <div className="mt-4 flex justify-end">
                            <Button variant="outline" size="sm" className="border-red-500/30 text-red-400 hover:bg-red-500/10" onClick={() => handleCancelSale(sale.id)}>
                              Stornieren
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="audit" className="mt-6">
            <ScrollArea className="h-[calc(100vh-250px)] pr-4">
              <div className="space-y-3 pb-8">
                {state.auditLog.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 font-medium">Keine Log-Einträge vorhanden.</div>
                ) : (
                  [...state.auditLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((log) => (
                    <div key={log.id} className="glass p-4 rounded-2xl flex items-start gap-4 border-l-4" style={{
                      borderLeftColor: 
                        log.type === 'SALE' ? '#10b981' : 
                        log.type.includes('CANCEL') ? '#ef4444' : 
                        log.type.includes('DEBT') ? '#f97316' : 
                        log.type.includes('PRODUCT') ? '#3b82f6' : 
                        log.type === 'WITHDRAWAL' ? '#eab308' : '#6b7280'
                    }}>
                      <div className="flex-1">
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="font-bold text-white text-sm">{log.type}</span>
                          <span className="text-xs text-gray-500">{formatDate(log.date)}</span>
                        </div>
                        <p className="text-sm text-gray-300">{log.details}</p>
                        <p className="text-xs text-gray-600 mt-1 font-mono">Ref: {log.refId}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </TabsContent>

        </Tabs>
      </div>
    </Layout>
  );
}

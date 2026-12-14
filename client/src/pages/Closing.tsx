import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Calculator, Save, AlertCircle, RefreshCw } from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export default function Closing() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  
  const [actualCash, setActualCash] = useState<string>("");
  const [showZBon, setShowZBon] = useState(false);
  const [closingData, setClosingData] = useState<any>(null);

  // We look at all sales today that were not cancelled
  const today = new Date().toISOString().split('T')[0];
  const todaySales = useMemo(() => {
    return state.sales.filter(s => s.status !== 'cancelled' && s.date.startsWith(today));
  }, [state.sales, today]);

  // Calculations
  const expectedCash = todaySales
    .filter(s => s.paymentMethod === 'Bar')
    .reduce((sum, sale) => sum + sale.total, 0);

  const cardRevenue = todaySales
    .filter(s => s.paymentMethod === 'Karte')
    .reduce((sum, sale) => sum + sale.total, 0);
    
  const totalRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  
  const parsedActualCash = parseFloat(actualCash || "0");
  const difference = parsedActualCash - expectedCash;

  const handleClosing = () => {
    if (actualCash === "") {
      toast({ title: "Fehler", description: "Bitte gezählten Barbestand eingeben.", variant: "destructive" });
      return;
    }

    dispatch({
      type: "ADD_DAILY_CLOSING",
      expectedCash,
      actualCash: parsedActualCash,
      difference,
      totalRevenue,
      salesCount: todaySales.length
    });

    setClosingData({
      date: new Date().toISOString(),
      expectedCash,
      actualCash: parsedActualCash,
      difference,
      totalRevenue,
      cardRevenue,
      salesCount: todaySales.length
    });
    
    setShowZBon(true);
    setActualCash("");
  };

  return (
    <Layout title="Tagesabschluss (Kassensturz)">
      <div className="max-w-[800px] mx-auto pb-24 px-4 mt-6">
        
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass-lg border-white/5 bg-black/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                Zählprotokoll (Bargeld)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-2">Erwarteter Barbestand</label>
                <div className="text-4xl font-black text-white">€{expectedCash.toFixed(2)}</div>
              </div>
              
              <div className="pt-4 border-t border-white/10">
                <label className="text-xs font-bold text-emerald-400 uppercase tracking-widest block mb-2">Gezählter Barbestand (Ist)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-gray-500">€</span>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    value={actualCash}
                    onChange={e => setActualCash(e.target.value)}
                    className="h-16 pl-12 text-3xl font-black rounded-2xl bg-white/5 border-white/10"
                  />
                </div>
              </div>

              {actualCash !== "" && (
                <div className={`p-4 rounded-xl border ${difference === 0 ? 'bg-emerald-500/10 border-emerald-500/30' : difference > 0 ? 'bg-blue-500/10 border-blue-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                  <div className="text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-1">
                    {difference === 0 ? 'Kasse stimmt' : difference > 0 ? 'Überschuss' : 'Fehlbetrag'}
                    {difference !== 0 && <AlertCircle className="w-3 h-3" />}
                  </div>
                  <div className={`text-2xl font-black ${difference === 0 ? 'text-emerald-400' : difference > 0 ? 'text-blue-400' : 'text-red-400'}`}>
                    {difference > 0 ? '+' : ''}{difference.toFixed(2)} €
                  </div>
                </div>
              )}

              <Button 
                className="w-full h-14 rounded-xl text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-lg"
                onClick={handleClosing}
              >
                <Save className="w-5 h-5 mr-2" />
                Tagesabschluss buchen
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-lg border-white/5 bg-black/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-purple-400" />
                Heutige Statistiken
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-white/5 flex justify-between items-center">
                <span className="text-gray-400 font-bold">Gesamtumsatz (Heute)</span>
                <span className="text-2xl font-black text-white">€{totalRevenue.toFixed(2)}</span>
              </div>
              
              <div className="p-4 rounded-xl bg-white/5 flex justify-between items-center">
                <span className="text-gray-400 font-bold">Davon Bar</span>
                <span className="text-xl font-bold text-white">€{expectedCash.toFixed(2)}</span>
              </div>

              <div className="p-4 rounded-xl bg-white/5 flex justify-between items-center">
                <span className="text-gray-400 font-bold">Davon Karte</span>
                <span className="text-xl font-bold text-white">€{cardRevenue.toFixed(2)}</span>
              </div>

              <div className="p-4 rounded-xl bg-white/5 flex justify-between items-center">
                <span className="text-gray-400 font-bold">Anzahl Verkäufe</span>
                <span className="text-xl font-bold text-white">{todaySales.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* Z-Bon Dialog */}
      <Dialog open={showZBon} onOpenChange={setShowZBon}>
        <DialogContent className="max-w-[400px] rounded-3xl glass-lg border-white/10 p-0 shadow-2xl overflow-hidden [&>button]:hidden">
          <div className="bg-white text-black p-6 font-mono text-sm relative">
            <div className="text-center mb-6 border-b-2 border-black border-dashed pb-4">
              <h2 className="text-2xl font-black uppercase tracking-widest">Rechner Pro</h2>
              <p className="text-xs mt-1">Tagesabschluss (Z-Bon)</p>
            </div>
            
            {closingData && (
              <>
                <div className="flex justify-between mb-6 text-xs font-bold border-b-2 border-black border-dashed pb-4">
                  <span>Datum:</span>
                  <span>{new Date(closingData.date).toLocaleDateString('de-DE')} {new Date(closingData.date).toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'})}</span>
                </div>

                <div className="space-y-2 mb-6 border-b-2 border-black border-dashed pb-4">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Gesamtumsatz</span>
                    <span>€{closingData.totalRevenue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>- davon Bar</span>
                    <span>€{closingData.expectedCash.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>- davon Karte/Andere</span>
                    <span>€{closingData.cardRevenue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between mt-2 pt-2 border-t border-gray-300">
                    <span>Anzahl Transaktionen</span>
                    <span>{closingData.salesCount}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-8">
                  <div className="font-black text-center mb-2">KASSENSTURZ</div>
                  <div className="flex justify-between">
                    <span>Soll-Bestand (Bar)</span>
                    <span>€{closingData.expectedCash.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ist-Bestand (Gezählt)</span>
                    <span>€{closingData.actualCash.toFixed(2)}</span>
                  </div>
                  <div className={`flex justify-between font-bold pt-2 ${closingData.difference === 0 ? '' : closingData.difference > 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    <span>Differenz</span>
                    <span>{closingData.difference > 0 ? '+' : ''}€{closingData.difference.toFixed(2)}</span>
                  </div>
                </div>
              </>
            )}

            <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-gray-300 to-transparent opacity-50" style={{ backgroundImage: 'linear-gradient(to right, #ccc 50%, rgba(255,255,255,0) 0%)', backgroundPosition: 'bottom', backgroundSize: '10px 1px', backgroundRepeat: 'repeat-x' }}></div>
          </div>
          
          <div className="p-4 grid grid-cols-1 gap-3 bg-black/60">
            <Button 
              className="h-12 rounded-xl font-bold bg-primary hover:bg-primary/90 text-white shadow-xl border-none"
              onClick={() => setShowZBon(false)}
            >
              Drucken & Schließen
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </Layout>
  );
}

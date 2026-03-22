import { useRoute, useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Trash2, CreditCard, TrendingUp, Phone, Calendar, Clock, Edit2 } from "lucide-react";

export default function DebtorDetail() {
  const [match, params] = useRoute("/debtor/:id");
  const [_location, setLocation] = useLocation();
  const { state, dispatch } = useStore();
  const { toast } = useToast();

  const debtorId = params?.id;
  const debtor = state.debtors.find(d => d.id === debtorId);

  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [formData, setFormData] = useState({ productName: "", quantity: "1", unitPrice: "" });
  const [payAmount, setPayAmount] = useState("");

  if (!match || !debtor) {
    return (
      <div className="flex flex-col items-center justify-center h-[100dvh] bg-background text-gray-400 p-6 text-center">
        <div className="w-16 h-16 rounded-full glass flex items-center justify-center mb-4">
          <Trash2 className="w-8 h-8 opacity-50" />
        </div>
        <p className="text-lg font-medium text-white mb-2">Kunde nicht gefunden</p>
        <p className="text-sm mb-6">Dieser Eintrag existiert nicht mehr oder wurde gelöscht.</p>
        <Button onClick={() => setLocation("/debtors")} className="bg-purple-600 hover:bg-purple-700 text-white rounded-full px-8">
          Zurück zur Übersicht
        </Button>
      </div>
    );
  }

  const handleAddItem = () => {
    if (!formData.productName.trim() || !formData.quantity || !formData.unitPrice) {
      toast({ title: "Fehler", description: "Alle Felder sind erforderlich.", variant: "destructive" });
      return;
    }

    const quantity = parseInt(formData.quantity, 10);
    const unitPrice = parseFloat(formData.unitPrice);

    if (isNaN(quantity) || isNaN(unitPrice) || quantity <= 0 || unitPrice < 0) {
      toast({ title: "Fehler", description: "Ungültige Eingabe.", variant: "destructive" });
      return;
    }

    dispatch({
      type: "ADD_DEBT_ITEM",
      debtorId: debtorId as string,
      productName: formData.productName,
      quantity,
      unitPrice,
    });

    setFormData({ productName: "", quantity: "1", unitPrice: "" });
    setIsAddItemOpen(false);
    toast({ title: "Erfolg", description: "Artikel hinzugefügt." });
  };

  const handleRemoveItem = (itemId: string) => {
    dispatch({ type: "REMOVE_DEBT_ITEM", debtorId: debtorId as string, itemId });
    toast({ title: "Gelöscht", description: "Artikel entfernt." });
  };

  const handlePay = () => {
    const amount = parseFloat(payAmount);
    if (!isNaN(amount) && amount > 0) {
      dispatch({ type: "PAY_DEBT", debtorId: debtorId as string, amount });
      setPayAmount("");
      setIsPayOpen(false);
      toast({ title: "Zahlung gebucht", description: `€${amount.toFixed(2)}` });
    }
  };

  const totalPaid = debtor.payments.reduce((sum, p) => sum + p.amount, 0);
  const initialAmount = debtor.balance + totalPaid;

  // Mock status for UI
  const idHash = debtor.id.charCodeAt(0) % 4;
  const statusColor = debtor.balance <= 0 ? "text-emerald-400 bg-emerald-400/10" : 
                      idHash === 0 ? "text-red-500 bg-red-500/10" : 
                      idHash === 1 ? "text-orange-400 bg-orange-400/10" : 
                      idHash === 2 ? "text-yellow-400 bg-yellow-400/10" : 
                      "text-blue-400 bg-blue-400/10";
  const statusText = debtor.balance <= 0 ? "Bezahlt" : 
                     idHash === 0 ? "Überfällig" : 
                     idHash === 1 ? "Heute fällig" : 
                     idHash === 2 ? "Bald fällig" : 
                     "Offen";

  return (
    <div className="flex flex-col h-[100dvh] bg-background overflow-hidden relative">
      {/* Background Gradient */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-purple-900/20 to-transparent pointer-events-none" />

      {/* Header */}
      <header className="safe-area-pt bg-transparent z-10 flex-shrink-0">
        <div className="h-16 flex items-center px-4 justify-between">
          <button onClick={() => setLocation("/debtors")} className="flex items-center justify-center w-10 h-10 rounded-full glass border-white/10 text-white hover:bg-white/10 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            <button className="flex items-center justify-center w-10 h-10 rounded-full glass border-white/10 text-white hover:bg-white/10 transition-colors">
              <Phone className="h-4 w-4" />
            </button>
            <button className="flex items-center justify-center w-10 h-10 rounded-full glass border-white/10 text-white hover:bg-white/10 transition-colors">
              <Edit2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 z-10">
        <div className="max-w-4xl mx-auto px-4 space-y-6 animate-fadeInUp">
          
          {/* Profile Header */}
          <div className="flex flex-col items-center text-center mt-2 mb-6">
            <div className="w-24 h-24 rounded-full glass border-2 border-white/20 bg-gradient-to-br from-purple-500/40 to-pink-500/40 flex items-center justify-center mb-4 shadow-xl shadow-purple-500/20">
              <span className="text-3xl font-black text-white">{debtor.name.substring(0, 2).toUpperCase()}</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">{debtor.name}</h1>
            <div className="flex items-center justify-center gap-2">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor}`}>
                {statusText}
              </span>
              {debtor.balance > 0 && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> 14. Aug
                </span>
              )}
            </div>
          </div>
          
          {/* Amount Cards */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="glass-lg border-white/10 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-3 opacity-20">
                <CreditCard className="w-12 h-12 text-red-400" />
              </div>
              <CardContent className="p-4 relative z-10">
                <div className="text-xs text-gray-400 mb-1 font-medium">Noch offen</div>
                <div className={`text-2xl font-black ${debtor.balance > 0 ? 'bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent' : 'text-emerald-400'}`}>
                  €{debtor.balance.toFixed(2)}
                </div>
                <div className="text-[10px] text-gray-500 mt-1">
                  von ursprünglich €{initialAmount.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-lg border-white/10 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-3 opacity-20">
                <TrendingUp className="w-12 h-12 text-emerald-400" />
              </div>
              <CardContent className="p-4 relative z-10">
                <div className="text-xs text-gray-400 mb-1 font-medium">Bereits bezahlt</div>
                <div className="text-2xl font-black text-emerald-400">
                  €{totalPaid.toFixed(2)}
                </div>
                <div className="text-[10px] text-gray-500 mt-1">
                  in {debtor.payments.length} Zahlung{debtor.payments.length !== 1 ? 'en' : ''}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions (Reminder) */}
          {debtor.balance > 0 && (
            <Card className="glass border-white/5 bg-white/5">
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">Erinnerung aktivieren</div>
                    <div className="text-xs text-gray-400">Benachrichtigung vor Fälligkeit</div>
                  </div>
                </div>
                <div className="w-12 h-6 bg-white/10 rounded-full relative cursor-pointer">
                  <div className="absolute left-1 top-1 w-4 h-4 bg-gray-400 rounded-full transition-all"></div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Schuldenartikel */}
          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center px-1">
              <h2 className="font-bold text-white text-lg">Rechnungsposten</h2>
              <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="rounded-full bg-white/10 text-white hover:bg-white/20 h-8 px-3 text-xs border-0">
                    <Plus className="h-3 w-3 mr-1" /> Neu
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[320px] rounded-xl glass-lg border-white/10">
                  <DialogHeader>
                    <DialogTitle className="text-white">Posten hinzufügen</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-300">Artikel Name</label>
                      <Input 
                        placeholder="z.B. Cola 0.5L"
                        value={formData.productName}
                        onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
                        className="glass border-white/15 text-white h-12"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-300">Menge</label>
                        <Input 
                          type="number"
                          placeholder="1"
                          value={formData.quantity}
                          onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                          className="glass border-white/15 text-white h-12 text-center"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-300">Preis/Stk (€)</label>
                        <Input 
                          type="number"
                          placeholder="0.00"
                          step="0.01"
                          value={formData.unitPrice}
                          onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: e.target.value }))}
                          className="glass border-white/15 text-white h-12"
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddItem} className="w-full h-12 text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 border-none">Speichern</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-2">
              {debtor.items.length === 0 ? (
                <div className="text-center glass-sm border-white/5 rounded-xl py-8">
                  <p className="text-sm text-gray-400">Keine einzelnen Posten erfasst.</p>
                </div>
              ) : (
                debtor.items.map(item => (
                  <div key={item.id} className="glass-sm border-white/5 p-3 rounded-xl flex justify-between items-center group hover:bg-white/5 transition-colors">
                    <div className="flex-1">
                      <div className="font-medium text-sm text-white mb-1">{item.productName}</div>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span className="bg-white/10 px-1.5 py-0.5 rounded text-white">{item.quantity}x</span>
                        <span>à €{item.unitPrice.toFixed(2)}</span>
                        <span className="text-gray-600">•</span>
                        <span>{new Date(item.date).toLocaleDateString('de-DE')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-white">€{item.totalPrice.toFixed(2)}</span>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8 rounded-full text-gray-500 hover:text-red-400 hover:bg-red-400/10"
                        onClick={() => handleRemoveItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Zahlungen */}
          {debtor.payments.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-white/10">
              <h2 className="font-bold text-white text-lg px-1">Zahlungsverlauf</h2>
              <div className="glass-sm border-white/5 rounded-xl overflow-hidden">
                {[...debtor.payments].reverse().map((payment, idx, arr) => (
                  <div key={idx} className={`flex justify-between items-center p-3 ${idx !== arr.length - 1 ? 'border-b border-white/5' : ''}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">Zahlung erhalten</div>
                        <div className="text-xs text-gray-400">
                          {new Date(payment.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <span className="font-bold text-emerald-400">+€{payment.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Sticky Bottom Payment Button */}
      {debtor.balance > 0 && (
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background/95 to-transparent pt-8 z-20">
          <div className="max-w-4xl mx-auto">
            <Dialog open={isPayOpen} onOpenChange={setIsPayOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full h-14 text-lg font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-xl shadow-emerald-500/20 border-none rounded-2xl gap-2">
                  <CreditCard className="h-6 w-6" /> Zahlung erfassen
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[320px] rounded-2xl glass-lg border-white/10">
                <DialogHeader>
                  <DialogTitle className="text-white text-xl">Zahlung buchen</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-4">
                  <div className="text-center p-5 glass rounded-2xl border border-white/5 bg-black/20">
                    <div className="text-sm text-gray-400 mb-1">{debtor.name}</div>
                    <div className="text-4xl font-black text-red-400">€{debtor.balance.toFixed(2)}</div>
                    <div className="text-xs text-gray-500 mt-2 uppercase tracking-wider font-bold">Noch offen</div>
                  </div>
                  
                  <div className="space-y-3">
                    <label className="text-xs font-medium text-gray-300">Teil- oder Vollzahlung (€)</label>
                    <div className="flex gap-2">
                      <Input 
                        type="number"
                        step="0.01"
                        placeholder={debtor.balance.toFixed(2)}
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="glass border-white/20 text-white rounded-xl h-14 text-2xl font-bold flex-1 text-center"
                      />
                      <Button 
                        variant="outline" 
                        className="h-14 px-4 glass border-white/10 text-gray-300 rounded-xl whitespace-nowrap font-bold"
                        onClick={() => setPayAmount(debtor.balance.toFixed(2))}
                      >
                        Voll
                      </Button>
                    </div>
                  </div>
                </div>
                <DialogFooter className="flex-col gap-2 sm:flex-col">
                  <Button onClick={handlePay} className="w-full h-14 text-lg font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-lg shadow-emerald-500/20 border-none rounded-xl" disabled={!payAmount}>
                    Buchen
                  </Button>
                  <DialogClose asChild>
                    <Button variant="ghost" className="w-full h-12 text-gray-400 rounded-xl">Abbrechen</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      )}
    </div>
  );
}

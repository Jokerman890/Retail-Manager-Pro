import { parseDecimal, validPayment, cents } from "@/lib/accounting";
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
import { ArrowLeft, Plus, Trash2, CreditCard, TrendingUp, Phone, Calendar, Clock, Edit2, MessageCircle } from "lucide-react";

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

    const quantity = parseDecimal(formData.quantity);
    const unitPrice = parseDecimal(formData.unitPrice);

    if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice) || !Number.isSafeInteger(Math.round(quantity * unitPrice * 100)) || quantity <= 0 || unitPrice < 0) {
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

  const canRemoveItem = (item: (typeof debtor.items)[number]) =>
    item.manual && !item.paid && !debtor.payments.some(p => p.status === "completed") &&
    Math.round(debtor.balance * 100) >= Math.round(item.totalPrice * 100);

  const handleRemoveItem = (itemId: string) => {
    const item = debtor.items.find(candidate => candidate.id === itemId);
    if (!item || !canRemoveItem(item)) return;
    dispatch({ type: "REMOVE_DEBT_ITEM", debtorId: debtorId as string, itemId });
    toast({ title: "Gelöscht", description: "Artikel entfernt." });
  };

  const handlePay = () => {
    const amount = parseDecimal(payAmount);
    if (!validPayment(debtor.balance, amount)) {
      toast({ title: "Ungültiger Betrag oder Überzahlung", variant: "destructive" });
      return;
    }
    dispatch({ type: "PAY_DEBT", debtorId: debtor.id, amount });
    setPayAmount("");
    setIsPayOpen(false);
    toast({ title: "Zahlung gebucht", description: `€${amount.toFixed(2)}` });
  };

  const handleCancelPayment = (paymentId: string) => {
    const matches = debtor.payments.filter(p => p.id === paymentId);
    const payment = matches[0];
    if (!paymentId || matches.length !== 1 || payment.status !== "completed" ||
        !(payment.amount > 0) || !Number.isSafeInteger(cents(debtor.balance) + cents(payment.amount)) ||
        state.debtors.filter(d => d.id === debtor.id).length !== 1) {
      toast({ title: "Zahlung nicht eindeutig. Bitte Buchung prüfen.", variant: "destructive" });
      return;
    }
    const amount = payment.amount.toLocaleString("de-DE", {style: "currency", currency: "EUR"});
    const when = new Date(payment.date).toLocaleString("de-DE");
    if (!window.confirm(`Zahlung über ${amount} vom ${when} für ${debtor.name} stornieren? Der offene Betrag steigt um ${amount}. Der Lagerbestand bleibt unverändert.`)) return;
    dispatch({ type: "CANCEL_PAYMENT", debtorId: debtor.id, paymentId });
  };

  const handleWhatsApp = () => {
    if (!debtor.phone) {
      toast({ title: "Fehlt", description: "Keine Telefonnummer hinterlegt.", variant: "destructive" });
      return;
    }
    
    // Format number for WhatsApp (remove spaces, leading zeros etc.)
    let phoneStr = debtor.phone.replace(/[^0-9+]/g, '');
    if (phoneStr.startsWith('00')) {
      phoneStr = '+' + phoneStr.substring(2);
    } else if (phoneStr.startsWith('0')) {
      phoneStr = '+49' + phoneStr.substring(1); // Default to German code if just local number
    }
    
    const amount = debtor.balance.toFixed(2);
    const text = encodeURIComponent(`Hallo ${debtor.name}, du hast noch einen offenen Betrag von ${amount}€ bei mir. Bitte denk an die Begleichung!`);
    
    window.open(`https://wa.me/${phoneStr}?text=${text}`, '_blank');
  };

  const completed = debtor.payments.filter(p => p.status === "completed");
  const totalPaid = completed.reduce((sum, p) => sum + p.amount, 0);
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
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-primary/20 to-transparent pointer-events-none" />

      {/* Header */}
      <header className="safe-area-pt bg-transparent z-10 flex-shrink-0">
        <div className="h-16 flex items-center px-4 justify-between">
          <button onClick={() => setLocation("/debtors")} className="flex items-center justify-center w-11 h-11 rounded-full glass border-white/10 text-white hover:bg-white/10 transition-colors shadow-sm">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-3">
            {debtor.phone && (
              <button 
                onClick={handleWhatsApp}
                className="flex items-center justify-center w-11 h-11 rounded-full glass border-white/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors shadow-sm"
              >
                <MessageCircle className="h-5 w-5" />
              </button>
            )}
            <button className="flex items-center justify-center w-11 h-11 rounded-full glass border-white/10 text-white hover:bg-white/10 transition-colors shadow-sm">
              <Phone className="h-5 w-5" />
            </button>
            <button className="flex items-center justify-center w-11 h-11 rounded-full glass border-white/10 text-white hover:bg-white/10 transition-colors shadow-sm">
              <Edit2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-32 z-10">
        <div className="max-w-4xl mx-auto px-4 space-y-6 animate-fadeInUp">
          
          {/* Profile Header */}
          <div className="flex flex-col items-center text-center mt-2 mb-6">
            <div className="w-28 h-28 rounded-3xl glass border border-white/20 bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(var(--primary),0.2)] rotate-3 hover:rotate-0 transition-transform duration-300">
              <span className="text-4xl font-black text-white">{debtor.name.substring(0, 2).toUpperCase()}</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight mb-2">{debtor.name}</h1>
            <div className="flex items-center justify-center gap-2">
              <span className={`text-[10px] px-3 py-1 rounded-md font-bold uppercase tracking-wider ${statusColor}`}>
                {statusText}
              </span>
              {debtor.balance > 0 && (
                <span className="text-xs text-gray-400 font-medium flex items-center gap-1 bg-white/5 px-3 py-1 rounded-md">
                  <Calendar className="w-3 h-3" /> 14. Aug
                </span>
              )}
            </div>
          </div>
          
          {/* Amount Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="glass-lg border-white/5 overflow-hidden relative rounded-3xl p-1">
              <div className="absolute -top-4 -right-4 p-3 opacity-10 rotate-12">
                <CreditCard className="w-24 h-24 text-white" />
              </div>
              <CardContent className="p-5 relative z-10">
                <div className="text-xs text-gray-400 mb-1 font-bold uppercase tracking-wider">Noch offen</div>
                <div className={`text-3xl font-black tracking-tight ${debtor.balance > 0 ? 'text-white' : 'text-emerald-400'}`}>
                  €{debtor.balance.toFixed(2)}
                </div>
                <div className="text-[11px] text-gray-500 mt-2 font-medium">
                  von ursprünglich €{initialAmount.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-lg border-white/5 overflow-hidden relative rounded-3xl p-1">
              <div className="absolute -top-4 -right-4 p-3 opacity-10 rotate-12">
                <TrendingUp className="w-24 h-24 text-emerald-400" />
              </div>
              <CardContent className="p-5 relative z-10">
                <div className="text-xs text-gray-400 mb-1 font-bold uppercase tracking-wider">Bereits bezahlt</div>
                <div className="text-3xl font-black tracking-tight text-emerald-400">
                  €{totalPaid.toFixed(2)}
                </div>
                <div className="text-[11px] text-gray-500 mt-2 font-medium">
                  in {completed.length} Zahlung{completed.length !== 1 ? 'en' : ''}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions (Reminder) */}
          {debtor.balance > 0 && (
            <Card 
              className="glass-lg border-white/5 rounded-3xl p-1 overflow-hidden relative group cursor-pointer hover:bg-emerald-500/10 transition-colors"
              onClick={handleWhatsApp}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                    <MessageCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">Erinnerung senden</div>
                    <div className="text-xs text-gray-400 font-medium">WhatsApp Nachricht mit Betrag</div>
                  </div>
                </div>
                <div className="w-10 h-10 bg-white/5 rounded-full relative shadow-inner flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Schuldenartikel */}
          <div className="space-y-4 pt-4">
            <div className="flex justify-between items-end px-2 mb-2">
              <h2 className="font-bold text-white text-xl tracking-tight">Rechnungsposten</h2>
              <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="rounded-full bg-white/10 text-white hover:bg-white/20 font-bold h-9 px-4 border-0 shadow-sm">
                    <Plus className="h-4 w-4 mr-1" /> Posten
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[340px] rounded-3xl glass-lg border-white/10 p-6">
                  <DialogHeader>
                    <DialogTitle className="text-white text-xl font-bold text-center">Posten hinzufügen</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-5 py-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Artikel Name</label>
                      <Input 
                        placeholder="z.B. Cola 0.5L"
                        value={formData.productName}
                        onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
                        className="glass border-white/10 text-white h-14 rounded-2xl px-4 text-lg focus-visible:ring-primary/50"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Menge</label>
                        <Input 
                          type="text" inputMode="decimal"
                          placeholder="1"
                          value={formData.quantity}
                          onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                          className="glass border-white/10 text-white h-14 rounded-2xl text-center text-xl font-bold focus-visible:ring-primary/50"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Preis/Stk</label>
                        <Input 
                          type="text" inputMode="decimal"
                          placeholder="0.00"
                          step="0.01"
                          value={formData.unitPrice}
                          onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: e.target.value }))}
                          className="glass border-white/10 text-white h-14 rounded-2xl px-4 text-lg font-bold focus-visible:ring-primary/50"
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddItem} className="w-full h-14 rounded-2xl text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(var(--primary),0.3)] border-none">Posten speichern</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-3">
              {debtor.items.length === 0 ? (
                <div className="text-center glass-lg border-white/5 rounded-3xl py-10 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-3">
                    <Trash2 className="w-8 h-8 text-white/20" />
                  </div>
                  <p className="text-base font-bold text-white mb-1">Keine Posten erfasst</p>
                  <p className="text-sm text-gray-400">Tippe auf "Posten", um Einträge hinzuzufügen.</p>
                </div>
              ) : (
                debtor.items.map(item => (
                  <div key={item.id} className="glass-lg border-white/5 p-4 rounded-3xl flex justify-between items-center group hover:bg-white/5 transition-colors">
                    <div className="flex-1">
                      <div className="font-bold text-base text-white mb-1">{item.productName}</div>
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                        <span className="bg-white/10 px-2 py-0.5 rounded-md text-white">{item.quantity}x</span>
                        <span>à €{item.unitPrice.toFixed(2)}</span>
                        <span className="text-gray-600 px-1">•</span>
                        <span>{new Date(item.date).toLocaleDateString('de-DE')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-white text-lg">€{item.totalPrice.toFixed(2)}</span>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-10 w-10 rounded-full text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                        disabled={!canRemoveItem(item)}
                        aria-label="Manuellen Posten entfernen"
                        onClick={() => handleRemoveItem(item.id)}
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Zahlungen */}
          {debtor.payments.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-white/5">
              <h2 className="font-bold text-white text-xl px-2 tracking-tight">Zahlungsverlauf</h2>
              <div className="glass-lg border-white/5 rounded-3xl overflow-hidden p-1">
                {[...debtor.payments].reverse().map((payment, idx, arr) => (
                  <div key={idx} className={`flex justify-between items-center p-4 ${idx !== arr.length - 1 ? 'border-b border-white/5' : ''}`}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center shadow-inner">
                        <TrendingUp className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-base font-bold text-white mb-0.5">{payment.status === "cancelled" ? "Storniert" : "Zahlung"}</div>
                        <div className="text-xs text-gray-400 font-medium">
                          {new Date(payment.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={payment.status === "completed" ? "font-bold text-emerald-400" : "text-gray-400 line-through"}>
                        €{payment.amount.toFixed(2)}
                      </span>
                      {payment.status === "completed" && (
                        <Button type="button" size="sm" variant="ghost" className="text-red-400 px-1"
                          onClick={() => handleCancelPayment(payment.id)}>
                          Zahlung stornieren
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Sticky Bottom Payment Button */}
      {debtor.balance > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background/95 to-transparent pt-12 z-50 pointer-events-none pb-8">
          <div className="max-w-4xl mx-auto pointer-events-auto">
            <Dialog open={isPayOpen} onOpenChange={setIsPayOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full h-16 text-lg font-bold bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_10px_30px_rgba(16,185,129,0.3)] border-none rounded-3xl gap-2 active:scale-[0.98] transition-all">
                  <CreditCard className="h-6 w-6" /> Zahlung erfassen
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[340px] rounded-3xl glass-lg border-white/10 p-6">
                <DialogHeader>
                  <DialogTitle className="text-white text-xl font-bold text-center">Zahlung buchen</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-6">
                  <div className="text-center p-6 glass rounded-3xl border border-white/5 bg-black/20 shadow-inner">
                    <div className="text-sm font-medium text-gray-400 mb-2">{debtor.name}</div>
                    <div className="text-5xl font-black text-white tracking-tighter">€{debtor.balance.toFixed(2)}</div>
                    <div className="text-xs font-bold text-red-400 mt-2 uppercase tracking-widest">Noch offen</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Zahlbetrag (€)</label>
                    <div className="flex gap-2">
                      <Input 
                        type="text" inputMode="decimal"
                        step="0.01"
                        placeholder={debtor.balance.toFixed(2)}
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="glass border-white/10 text-white rounded-2xl h-14 text-2xl font-bold flex-1 text-center focus-visible:ring-emerald-500/50"
                      />
                      <Button 
                        variant="outline" 
                        className="h-14 px-5 glass border-white/10 text-white rounded-2xl whitespace-nowrap font-bold hover:bg-white/10"
                        onClick={() => setPayAmount(debtor.balance.toFixed(2))}
                      >
                        Voll
                      </Button>
                    </div>
                  </div>
                </div>
                <DialogFooter className="flex-col gap-3 sm:flex-col mt-2">
                  <Button onClick={handlePay} className="w-full h-14 text-lg font-bold bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] border-none rounded-2xl" disabled={!payAmount}>
                    Jetzt buchen
                  </Button>
                  <DialogClose asChild>
                    <Button variant="ghost" className="w-full h-12 text-gray-400 font-semibold hover:text-white hover:bg-white/5 rounded-2xl">Abbrechen</Button>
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

import { parseDecimal, validPayment } from "@/lib/accounting";
import { Layout } from "@/components/Layout";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { ChevronRight, Wallet, Trash2, Calendar, Filter, Phone, Plus } from "lucide-react";

export default function Debtors() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [_location, setLocation] = useLocation();
  
  const [newDebtorName, setNewDebtorName] = useState("");
  const [newDebtorPhone, setNewDebtorPhone] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [activeDebtor, setActiveDebtor] = useState<string | null>(null);
  
  // Filtering
  const [filterStatus, setFilterStatus] = useState<"alle" | "offen" | "fällig" | "bezahlt">("alle");

  const handleAddDebtor = () => {
    if (newDebtorName.trim()) {
      dispatch({ type: "ADD_DEBTOR", name: newDebtorName, phone: newDebtorPhone.trim() || undefined });
      setNewDebtorName("");
      setNewDebtorPhone("");
      setIsAddOpen(false);
      toast({ title: "Erfolgreich", description: "Kunde angelegt." });
    }
  };

  const handleDeleteDebtor = (id: string) => {
    const d = state.debtors.find(d => d.id === id);
    if (!d || d.balance || d.items.length || d.payments.length) {
      toast({title:"Kunden mit Buchungen können nicht gelöscht werden.", variant:"destructive"});
      return;
    }
    dispatch({ type: "DELETE_DEBTOR", id });
    toast({ title: "Gelöscht", description: "Kunde entfernt." });
  };

  const handlePay = () => {
    const amount = parseDecimal(payAmount);
    const debtor = state.debtors.find(d => d.id === activeDebtor);
    if (!debtor || !validPayment(debtor.balance, amount)) {
      toast({title:"Ungültiger Betrag oder Überzahlung", variant:"destructive"});
      return;
    }
    dispatch({ type: "PAY_DEBT", debtorId: debtor.id, amount });
    setPayAmount("");
    setActiveDebtor(null);
    toast({ title: "Zahlung gebucht", description: `€${amount.toFixed(2)} beglichen.` });
  };

  // Mock statuses for the UI (since actual due dates aren't in the store yet)
  const getStatus = (debtor: any) => {
    if (debtor.balance <= 0) return { label: "bezahlt", color: "text-emerald-400", bg: "bg-emerald-400/10" };
    
    // Randomize status for mockup purposes based on ID to keep it stable
    const idHash = debtor.id.charCodeAt(0) % 4;
    if (idHash === 0) return { label: "überfällig", color: "text-red-500", bg: "bg-red-500/10" };
    if (idHash === 1) return { label: "heute fällig", color: "text-orange-400", bg: "bg-orange-400/10" };
    if (idHash === 2) return { label: "bald fällig", color: "text-yellow-400", bg: "bg-yellow-400/10" };
    return { label: "offen", color: "text-blue-400", bg: "bg-blue-400/10" };
  };

  const filteredDebtors = state.debtors.filter(d => {
    if (filterStatus === "alle") return true;
    if (filterStatus === "bezahlt") return d.balance <= 0;
    if (filterStatus === "offen") return d.balance > 0;
    
    // For mockup "fällig" filter
    const status = getStatus(d);
    if (filterStatus === "fällig") return status.label.includes("fällig");
    return true;
  });

  // Sort by urgency (balance first, then our mock statuses)
  const sortedDebtors = [...filteredDebtors].sort((a, b) => {
    // Paid goes to bottom
    if (a.balance <= 0 && b.balance > 0) return 1;
    if (a.balance > 0 && b.balance <= 0) return -1;
    
    // Then sort by balance size (highest first)
    return b.balance - a.balance;
  });

  return (
    <Layout title="Schulden">
      <div className="p-4 space-y-4 animate-fadeInUp pb-32 max-w-4xl mx-auto">
        
        {/* Header Area */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            <Button 
              size="sm" 
              variant={filterStatus === "alle" ? "default" : "outline"}
              className={`rounded-full h-8 text-xs font-semibold ${filterStatus === "alle" ? "bg-white text-black border-transparent" : "glass border-white/10 text-white"}`}
              onClick={() => setFilterStatus("alle")}
            >
              Alle
            </Button>
            <Button 
              size="sm" 
              variant={filterStatus === "offen" ? "default" : "outline"}
              className={`rounded-full h-8 text-xs font-semibold ${filterStatus === "offen" ? "bg-blue-500 text-white border-blue-400/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]" : "glass border-white/10 text-white"}`}
              onClick={() => setFilterStatus("offen")}
            >
              Offen
            </Button>
            <Button 
              size="sm" 
              variant={filterStatus === "fällig" ? "default" : "outline"}
              className={`rounded-full h-8 text-xs font-semibold ${filterStatus === "fällig" ? "bg-red-500 text-white border-red-400/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : "glass border-white/10 text-white"}`}
              onClick={() => setFilterStatus("fällig")}
            >
              Fällig
            </Button>
          </div>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="rounded-full bg-primary text-white shrink-0 shadow-[0_0_20px_rgba(var(--primary),0.4)] font-bold px-4">
                <Plus className="w-4 h-4 mr-1" /> Neu
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[320px] rounded-3xl glass-lg border-white/10 p-6">
              <DialogHeader>
                <DialogTitle className="text-white text-xl font-bold text-center">Neuer Kunde</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400 px-1">Name</label>
                  <Input 
                    placeholder="Max Mustermann" 
                    value={newDebtorName}
                    onChange={(e) => setNewDebtorName(e.target.value)}
                    className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-lg focus-visible:ring-primary/50 focus-visible:border-primary/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-400 px-1">WhatsApp / Telefonnummer</label>
                  <Input 
                    placeholder="+49 170 1234567"
                    value={newDebtorPhone}
                    onChange={(e) => setNewDebtorPhone(e.target.value)}
                    className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-lg focus-visible:ring-primary/50 focus-visible:border-primary/50"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddDebtor} className="w-full h-14 rounded-2xl text-lg font-bold bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(var(--primary),0.3)]">
                  Kunde anlegen
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Debt Cards List */}
        <div className="space-y-3 animate-stagger">
          {sortedDebtors.map(debtor => {
            const status = getStatus(debtor);
            return (
              <Card key={debtor.id} className="glass-lg border-white/5 cursor-pointer hover:bg-white/5 active:scale-[0.98] transition-all duration-200 overflow-hidden" onClick={() => setLocation(`/debtor/${debtor.id}`)}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <Avatar className="h-14 w-14 rounded-2xl border border-white/10 bg-gradient-to-br from-primary/30 to-accent/30 shrink-0 shadow-inner">
                        <AvatarFallback className="text-white font-black text-xl">
                          {debtor.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="font-bold text-lg text-white truncate leading-tight mb-1">{debtor.name}</div>
                        <div className="flex items-center gap-2">
                          {debtor.balance > 0 ? (
                            <>
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${status.bg} ${status.color}`}>
                                {status.label}
                              </span>
                              <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> in 3 Tagen
                              </span>
                            </>
                          ) : (
                            <span className="text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400">
                              Abgeschlossen
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <div className={`text-xl font-black tracking-tight ${debtor.balance > 0 ? 'text-white' : 'text-emerald-400'}`}>
                        {debtor.balance > 0 ? `€${debtor.balance.toFixed(2)}` : '€0.00'}
                      </div>
                      
                      {debtor.balance > 0 && (
                        <Dialog open={activeDebtor === debtor.id} onOpenChange={(open) => setActiveDebtor(open ? debtor.id : null)}>
                          <DialogTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button size="sm" className="h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold px-4 border-0 mt-1 backdrop-blur-md">
                              Zahlen
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-[320px] rounded-3xl glass-lg border-white/10 p-6" onClick={(e) => e.stopPropagation()}>
                            <DialogHeader>
                              <DialogTitle className="text-white text-xl font-bold text-center">Zahlung erfassen</DialogTitle>
                            </DialogHeader>
                            <div className="py-4 space-y-6">
                              <div className="text-center p-6 glass rounded-3xl border border-white/5 bg-black/20 shadow-inner">
                                <div className="text-sm font-medium text-gray-400 mb-2">{debtor.name}</div>
                                <div className="text-5xl font-black text-white tracking-tighter">€{debtor.balance.toFixed(2)}</div>
                                <div className="text-xs font-bold text-red-400 mt-2 uppercase tracking-widest">Noch offen</div>
                              </div>
                              
                              <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-400 px-1">Zahlbetrag (€)</label>
                                <div className="flex gap-2">
                                  <Input 
                                    type="number" 
                                    placeholder={debtor.balance.toFixed(2)}
                                    value={payAmount}
                                    onChange={(e) => setPayAmount(e.target.value)}
                                    className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-2xl font-bold flex-1 text-center focus-visible:ring-emerald-500/50"
                                  />
                                  <Button 
                                    variant="outline" 
                                    className="h-14 px-5 rounded-2xl glass border-white/10 text-white font-bold hover:bg-white/10"
                                    onClick={() => setPayAmount(debtor.balance.toFixed(2))}
                                  >
                                    Voll
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <DialogFooter className="flex-col gap-3 sm:flex-col mt-2">
                              <Button onClick={handlePay} className="w-full h-14 rounded-2xl text-lg font-bold bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] border-none">
                                Zahlung buchen
                              </Button>
                              <DialogClose asChild>
                                <Button variant="ghost" className="w-full h-12 rounded-2xl text-gray-400 font-semibold hover:text-white hover:bg-white/5">Abbrechen</Button>
                              </DialogClose>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                    
                    <div className="pl-2 flex items-center">
                       <ChevronRight className="w-5 h-5 text-white/30" />
                    </div>

                  </div>
                </CardContent>
              </Card>
            );
          })}

          {sortedDebtors.length === 0 && (
            <div className="text-center p-16 glass-lg rounded-3xl border border-white/5 flex flex-col items-center justify-center mt-8">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4 shadow-inner">
                <Filter className="w-10 h-10 text-white/40" />
              </div>
              <p className="font-bold text-lg text-white mb-2">Keine Einträge</p>
              <p className="text-sm text-gray-400 font-medium">
                {filterStatus !== "alle" ? "Ändere den Filter für mehr Ergebnisse." : "Alles ist im grünen Bereich."}
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

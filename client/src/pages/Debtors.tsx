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
import { ChevronRight, Wallet, Trash2, Calendar, Filter, Phone } from "lucide-react";

export default function Debtors() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [_location, setLocation] = useLocation();
  
  const [newDebtorName, setNewDebtorName] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [activeDebtor, setActiveDebtor] = useState<string | null>(null);
  
  // Filtering
  const [filterStatus, setFilterStatus] = useState<"alle" | "offen" | "fällig" | "bezahlt">("alle");

  const handleAddDebtor = () => {
    if (newDebtorName.trim()) {
      dispatch({ type: "ADD_DEBTOR", name: newDebtorName });
      setNewDebtorName("");
      setIsAddOpen(false);
      toast({ title: "Erfolgreich", description: "Kunde angelegt." });
    }
  };

  const handleDeleteDebtor = (id: string) => {
    dispatch({ type: "DELETE_DEBTOR", id });
    toast({ title: "Gelöscht", description: "Kunde entfernt." });
  };

  const handlePay = () => {
    const amount = parseFloat(payAmount);
    if (activeDebtor && !isNaN(amount) && amount > 0) {
      dispatch({ type: "PAY_DEBT", debtorId: activeDebtor, amount });
      setPayAmount("");
      setActiveDebtor(null);
      toast({ title: "Zahlung gebucht", description: `€${amount.toFixed(2)} beglichen.` });
    }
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
      <div className="p-4 space-y-4 animate-fadeInUp pb-24 max-w-4xl mx-auto">
        
        {/* Header Area */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            <Button 
              size="sm" 
              variant={filterStatus === "alle" ? "default" : "outline"}
              className={`rounded-full h-8 text-xs ${filterStatus === "alle" ? "bg-purple-600 text-white border-transparent" : "glass border-white/10 text-gray-300"}`}
              onClick={() => setFilterStatus("alle")}
            >
              Alle
            </Button>
            <Button 
              size="sm" 
              variant={filterStatus === "offen" ? "default" : "outline"}
              className={`rounded-full h-8 text-xs ${filterStatus === "offen" ? "bg-blue-500/20 text-blue-400 border-blue-500/30" : "glass border-white/10 text-gray-300"}`}
              onClick={() => setFilterStatus("offen")}
            >
              Offen
            </Button>
            <Button 
              size="sm" 
              variant={filterStatus === "fällig" ? "default" : "outline"}
              className={`rounded-full h-8 text-xs ${filterStatus === "fällig" ? "bg-red-500/20 text-red-400 border-red-500/30" : "glass border-white/10 text-gray-300"}`}
              onClick={() => setFilterStatus("fällig")}
            >
              Fällig
            </Button>
          </div>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white shrink-0 shadow-lg shadow-purple-500/20">
                + Neu
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[320px] rounded-xl glass-lg border-white/10">
              <DialogHeader>
                <DialogTitle className="text-white">Neuer Kunde</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-3">
                <Input 
                  placeholder="Name des Kunden..." 
                  value={newDebtorName}
                  onChange={(e) => setNewDebtorName(e.target.value)}
                  className="glass border-white/15 text-white rounded-lg h-12"
                />
                <Input 
                  placeholder="Telefon (Optional)" 
                  className="glass border-white/15 text-white rounded-lg h-12"
                />
              </div>
              <DialogFooter>
                <Button onClick={handleAddDebtor} className="w-full h-12 text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 glow-primary shadow-xl">Speichern</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Debt Cards List */}
        <div className="space-y-3 animate-stagger">
          {sortedDebtors.map(debtor => {
            const status = getStatus(debtor);
            return (
              <Card key={debtor.id} className="glass-sm border-white/10 cursor-pointer hover:border-white/20 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300" onClick={() => setLocation(`/debtor/${debtor.id}`)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 justify-between">
                    
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <Avatar className="h-12 w-12 border border-white/10 bg-gradient-to-br from-purple-500/30 to-pink-500/30 shrink-0">
                        <AvatarFallback className="text-white font-bold text-lg">
                          {debtor.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="font-bold text-base text-white truncate">{debtor.name}</div>
                          {debtor.balance > 0 && (
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${status.bg} ${status.color} whitespace-nowrap`}>
                              {status.label}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className={`text-sm font-black ${debtor.balance > 0 ? 'bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent' : 'text-emerald-400'}`}>
                            {debtor.balance > 0 ? `€${debtor.balance.toFixed(2)}` : 'Bezahlt'}
                          </div>
                          
                          {debtor.balance > 0 && (
                            <div className="flex items-center gap-1 text-[11px] text-gray-500">
                              <Calendar className="w-3 h-3" />
                              <span>in 3 Tagen</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <ChevronRight className="h-5 w-5 text-gray-600" />
                      
                      {debtor.balance > 0 && (
                        <Dialog open={activeDebtor === debtor.id} onOpenChange={(open) => setActiveDebtor(open ? debtor.id : null)}>
                          <DialogTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button size="sm" className="h-8 px-3 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30">
                              Zahlen
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-[320px] rounded-xl glass-lg border-white/10" onClick={(e) => e.stopPropagation()}>
                            <DialogHeader>
                              <DialogTitle className="text-white">Zahlung erfassen</DialogTitle>
                            </DialogHeader>
                            <div className="py-4 space-y-4">
                              <div className="text-center p-4 glass rounded-xl border border-white/5 bg-black/20">
                                <div className="text-sm text-gray-400 mb-1">{debtor.name}</div>
                                <div className="text-3xl font-black text-red-400">€{debtor.balance.toFixed(2)}</div>
                                <div className="text-xs text-gray-500 mt-2">Noch offen</div>
                              </div>
                              
                              <div className="space-y-2">
                                <label className="text-xs font-medium text-gray-300">Teil- oder Vollzahlung (€)</label>
                                <div className="flex gap-2">
                                  <Input 
                                    type="number" 
                                    placeholder={debtor.balance.toFixed(2)}
                                    value={payAmount}
                                    onChange={(e) => setPayAmount(e.target.value)}
                                    className="glass border-white/20 text-white rounded-xl h-12 text-lg font-bold flex-1"
                                  />
                                  <Button 
                                    variant="outline" 
                                    className="h-12 px-4 glass border-white/10 text-gray-300"
                                    onClick={() => setPayAmount(debtor.balance.toFixed(2))}
                                  >
                                    Voll
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <DialogFooter className="flex-col gap-2 sm:flex-col">
                              <Button onClick={handlePay} className="w-full h-12 text-lg font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-lg shadow-emerald-500/20 border-none">
                                Zahlung buchen
                              </Button>
                              <DialogClose asChild>
                                <Button variant="ghost" className="w-full h-10 text-gray-400">Abbrechen</Button>
                              </DialogClose>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {sortedDebtors.length === 0 && (
            <div className="text-center p-12 text-gray-500 flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full glass flex items-center justify-center mb-4">
                <Filter className="w-8 h-8 text-gray-600" />
              </div>
              <p className="font-medium text-gray-400">Keine Schulden gefunden</p>
              <p className="text-sm mt-1">
                {filterStatus !== "alle" ? "Ändere den Filter, um mehr zu sehen." : "Alle Rechnungen sind bezahlt."}
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

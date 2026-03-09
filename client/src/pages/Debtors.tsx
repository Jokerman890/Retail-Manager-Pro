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
import { ChevronRight, Wallet, Trash2 } from "lucide-react";

export default function Debtors() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [_location, setLocation] = useLocation();
  
  const [newDebtorName, setNewDebtorName] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [activeDebtor, setActiveDebtor] = useState<string | null>(null);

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

  const sortedDebtors = [...state.debtors].sort((a, b) => b.balance - a.balance);

  return (
    <Layout title="Kunden & Schulden">
      <div className="p-4 space-y-4 animate-in fade-in pb-24">
        
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-sm font-medium text-muted-foreground">Übersicht</h2>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="rounded-full">
                + Neuer Kunde
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[320px] rounded-xl">
              <DialogHeader>
                <DialogTitle>Neuer Kunde</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <Input 
                  placeholder="Name des Kunden..." 
                  value={newDebtorName}
                  onChange={(e) => setNewDebtorName(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button onClick={handleAddDebtor} className="w-full">Speichern</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {sortedDebtors.map(debtor => (
            <Card key={debtor.id} className="shadow-sm border-border/50 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation(`/debtor/${debtor.id}`)}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <Avatar className="h-10 w-10 border bg-muted">
                      <AvatarFallback className="text-primary font-medium">
                        {debtor.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{debtor.name}</div>
                      <div className={`text-xs font-medium mt-1 ${debtor.balance > 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                        {debtor.balance > 0 ? `Schulden: €${debtor.balance.toFixed(2)}` : 'Ausgeglichen'}
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">
                        {debtor.items.length} Artikel | {debtor.payments.length} Zahlung{debtor.payments.length !== 1 ? 'en' : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {debtor.balance > 0 && (
                      <Dialog open={activeDebtor === debtor.id} onOpenChange={(open) => setActiveDebtor(open ? debtor.id : null)}>
                        <DialogTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button size="sm" className="rounded-full bg-primary/10 text-primary hover:bg-primary/20 shrink-0 gap-1">
                            <Wallet className="h-3 w-3" /> 
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-[320px] rounded-xl" onClick={(e) => e.stopPropagation()}>
                          <DialogHeader>
                            <DialogTitle>Zahlung buchen</DialogTitle>
                          </DialogHeader>
                          <div className="py-4 space-y-4">
                            <div className="text-center p-4 bg-muted/50 rounded-lg">
                              <div className="text-sm text-muted-foreground mb-1">{debtor.name}</div>
                              <div className="text-2xl font-bold text-destructive">Offen: €{debtor.balance.toFixed(2)}</div>
                            </div>
                            
                            <div className="space-y-2">
                              <label className="text-xs font-medium">Zahlungsbetrag (€)</label>
                              <Input 
                                type="number" 
                                placeholder={`max. ${debtor.balance.toFixed(2)}`}
                                value={payAmount}
                                onChange={(e) => setPayAmount(e.target.value)}
                              />
                            </div>
                          </div>
                          <DialogFooter className="flex-col gap-2 sm:flex-col">
                            <Button onClick={handlePay} className="w-full" disabled={!payAmount}>Zahlung erfassen</Button>
                            <DialogClose asChild>
                              <Button variant="ghost" className="w-full">Abbrechen</Button>
                            </DialogClose>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {state.debtors.length === 0 && (
            <div className="text-center p-8 text-muted-foreground text-sm">
              Noch keine Kunden angelegt.
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

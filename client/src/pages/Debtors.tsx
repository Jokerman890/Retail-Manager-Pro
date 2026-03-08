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
import { UserPlus, Wallet, History } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Debtors() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  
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

  const handlePay = () => {
    const amount = parseFloat(payAmount);
    if (activeDebtor && !isNaN(amount) && amount > 0) {
      dispatch({ type: "PAY_DEBT", debtorId: activeDebtor, amount });
      setPayAmount("");
      setActiveDebtor(null);
      toast({ title: "Zahlung gebucht", description: `€${amount.toFixed(2)} beglichen.` });
    }
  };

  // Sort: Debtors with highest balance first
  const sortedDebtors = [...state.debtors].sort((a, b) => b.balance - a.balance);

  return (
    <Layout title="Kunden & Offene Posten">
      <div className="p-4 space-y-4 animate-in fade-in">
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-medium text-muted-foreground">Übersicht</h2>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="gap-2 rounded-full">
                <UserPlus className="h-4 w-4" /> Neu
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
            <Card key={debtor.id} className="shadow-sm border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border bg-muted">
                    <AvatarFallback className="text-primary font-medium">
                      {debtor.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{debtor.name}</div>
                    <div className={`text-xs font-medium mt-1 ${debtor.balance > 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {debtor.balance > 0 ? `Schulden: €${debtor.balance.toFixed(2)}` : 'Ausgeglichen'}
                    </div>
                  </div>

                  {debtor.balance > 0 && (
                    <Dialog open={activeDebtor === debtor.id} onOpenChange={(open) => setActiveDebtor(open ? debtor.id : null)}>
                      <DialogTrigger asChild>
                        <Button size="sm" className="rounded-full bg-primary/10 text-primary hover:bg-primary/20 shrink-0 gap-1">
                          <Wallet className="h-3 w-3" /> Zahlen
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-[320px] rounded-xl">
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
                </div>

                {debtor.history.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-border/50">
                    <div className="text-[10px] text-muted-foreground flex items-center gap-1 mb-2 uppercase tracking-wider font-semibold">
                      <History className="h-3 w-3" /> Letzte Aktivitäten
                    </div>
                    <ScrollArea className="h-20">
                      <div className="space-y-2">
                        {[...debtor.history].reverse().slice(0, 5).map((entry, idx) => (
                          <div key={idx} className="flex justify-between text-xs items-center">
                            <span className="text-muted-foreground">
                              {new Date(entry.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className={`font-medium ${entry.type === 'payment' ? 'text-emerald-600' : 'text-destructive'}`}>
                              {entry.type === 'payment' ? '-' : '+'}€{entry.amount.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}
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

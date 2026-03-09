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
import { ArrowLeft, Plus, Trash2, CreditCard, TrendingUp } from "lucide-react";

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
      <div className="flex items-center justify-center h-screen text-muted-foreground">
        Kunde nicht gefunden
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
      debtorId,
      productName: formData.productName,
      quantity,
      unitPrice,
    });

    setFormData({ productName: "", quantity: "1", unitPrice: "" });
    setIsAddItemOpen(false);
    toast({ title: "Erfolg", description: "Artikel hinzugefügt." });
  };

  const handleRemoveItem = (itemId: string) => {
    dispatch({ type: "REMOVE_DEBT_ITEM", debtorId, itemId });
    toast({ title: "Gelöscht", description: "Artikel entfernt." });
  };

  const handlePay = () => {
    const amount = parseFloat(payAmount);
    if (!isNaN(amount) && amount > 0) {
      dispatch({ type: "PAY_DEBT", debtorId, amount });
      setPayAmount("");
      setIsPayOpen(false);
      toast({ title: "Zahlung gebucht", description: `€${amount.toFixed(2)}` });
    }
  };

  const totalPaid = debtor.payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="flex flex-col h-[100dvh] bg-background overflow-hidden">
      {/* Header */}
      <header className="safe-area-pt bg-card text-card-foreground shadow-sm z-10 flex-shrink-0">
        <div className="h-14 flex items-center px-4 gap-3">
          <button onClick={() => setLocation("/debtors")} className="flex items-center gap-1 text-primary hover:text-primary/80">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold flex-1">{debtor.name}</h1>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-4 pb-20">
        <div className="space-y-4 max-w-md mx-auto animate-in fade-in">
          
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="shadow-sm border-border/50">
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  <CreditCard className="h-4 w-4" /> Offen
                </div>
                <div className={`text-2xl font-bold ${debtor.balance > 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                  €{debtor.balance.toFixed(2)}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-border/50">
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  <TrendingUp className="h-4 w-4" /> Bezahlt
                </div>
                <div className="text-2xl font-bold text-emerald-600">
                  €{totalPaid.toFixed(2)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Schuldenartikel */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-sm">Schuldenartikel ({debtor.items.length})</h2>
              <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="gap-1 rounded-full">
                    <Plus className="h-4 w-4" /> Artikel
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[320px] rounded-xl">
                  <DialogHeader>
                    <DialogTitle>Schuldenartikel hinzufügen</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium">Artikel Name</label>
                      <Input 
                        placeholder="z.B. Vollkornbrot"
                        value={formData.productName}
                        onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="text-xs font-medium">Menge</label>
                        <Input 
                          type="number"
                          placeholder="1"
                          value={formData.quantity}
                          onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium">Preis/Stk (€)</label>
                        <Input 
                          type="number"
                          placeholder="0.00"
                          step="0.01"
                          value={formData.unitPrice}
                          onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddItem} className="w-full">Hinzufügen</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <ScrollArea className="h-[300px] border border-border/50 rounded-lg">
              <div className="space-y-2 p-3">
                {debtor.items.length === 0 ? (
                  <div className="text-center text-xs text-muted-foreground py-8">
                    Keine Artikel eingetragen
                  </div>
                ) : (
                  debtor.items.map(item => (
                    <Card key={item.id} className="shadow-none border-border/50">
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{item.productName}</div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {item.quantity} × €{item.unitPrice.toFixed(2)} = <span className="font-semibold text-foreground">€{item.totalPrice.toFixed(2)}</span>
                            </div>
                            <div className="text-[10px] text-muted-foreground mt-2">
                              {new Date(item.date).toLocaleDateString('de-DE')}
                            </div>
                          </div>
                          <Button 
                            size="icon" 
                            variant="destructive" 
                            className="h-7 w-7 rounded-full flex-shrink-0"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Zahlungen */}
          {debtor.payments.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-semibold text-sm">Zahlungshistorie</h2>
              <Card className="shadow-sm border-border/50">
                <CardContent className="p-3">
                  <div className="space-y-2">
                    {[...debtor.payments].reverse().map((payment, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm pb-2 border-b border-border/50 last:border-0 last:pb-0">
                        <span className="text-muted-foreground">
                          {new Date(payment.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="font-semibold text-emerald-600">-€{payment.amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Footer Actions */}
      {debtor.balance > 0 && (
        <div className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-card border-t border-border w-full max-w-md mx-auto">
          <Dialog open={isPayOpen} onOpenChange={setIsPayOpen}>
            <DialogTrigger asChild>
              <Button className="w-full rounded-2xl h-12 gap-2">
                <CreditCard className="h-5 w-5" /> Zahlung erfassen (€{debtor.balance.toFixed(2)})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[320px] rounded-xl">
              <DialogHeader>
                <DialogTitle>Zahlung erfassen</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">{debtor.name}</div>
                  <div className="text-2xl font-bold text-destructive">€{debtor.balance.toFixed(2)}</div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Betrag</label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder={debtor.balance.toFixed(2)}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter className="flex-col gap-2 sm:flex-col">
                <Button onClick={handlePay} className="w-full">Zahlung buchen</Button>
                <DialogClose asChild>
                  <Button variant="ghost" className="w-full">Abbrechen</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}

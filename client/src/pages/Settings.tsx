import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Lock, Save, Trash2, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";

export default function Settings() {
  const { toast } = useToast();
  const { state, dispatch } = useStore();
  
  const [pin, setPin] = useState(state.settings.pin);
  const [isPinEnabled, setIsPinEnabled] = useState(state.settings.isPinEnabled);
  const [autoLockMinutes, setAutoLockMinutes] = useState(state.settings.autoLockMinutes.toString());

  useEffect(() => {
    setPin(state.settings.pin);
    setIsPinEnabled(state.settings.isPinEnabled);
    setAutoLockMinutes(state.settings.autoLockMinutes.toString());
  }, [state.settings]);

  const handleSave = () => {
    if (isPinEnabled && pin.length !== 4) {
      toast({ title: "Fehler", description: "Die PIN muss genau 4 Ziffern lang sein.", variant: "destructive" });
      return;
    }
    
    dispatch({ 
      type: "UPDATE_SETTINGS", 
      settings: { 
        pin, 
        isPinEnabled, 
        autoLockMinutes: parseInt(autoLockMinutes) || 5 
      } 
    });
    toast({ title: "Gespeichert", description: "Sicherheitseinstellungen wurden aktualisiert." });
  };

  const handleClearData = () => {
    if (confirm("WARNUNG: Möchten Sie wirklich ALLE Daten (Verkäufe, Produkte, Kunden) unwiderruflich löschen?")) {
      if (confirm("Sind Sie sich absolut sicher? Diese Aktion kann nicht rückgängig gemacht werden!")) {
        localStorage.removeItem("rechner_pro_state_v1");
        window.location.reload();
      }
    }
  };

  return (
    <Layout title="Einstellungen">
      <div className="p-4 space-y-6 max-w-2xl mx-auto pb-32">
        
        {/* Security & Access */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Sicherheit & Zugriff</h3>
          <Card className="glass-lg border-white/5 overflow-hidden rounded-3xl p-1">
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">PIN-Schutz</div>
                    <div className="text-xs font-medium text-gray-400">Business-Bereich sperren</div>
                  </div>
                </div>
                <Switch checked={isPinEnabled} onCheckedChange={setIsPinEnabled} />
              </div>

              {isPinEnabled && (
                <div className="p-4 space-y-4 bg-white/5">
                  <div className="space-y-2">
                    <Label className="text-gray-400">4-stellige PIN</Label>
                    <Input 
                      type="password" 
                      maxLength={4} 
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                      className="glass bg-black/50 text-xl font-black tracking-widest text-center"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-400">Auto-Lock nach Inaktivität (Minuten)</Label>
                    <Input 
                      type="number" 
                      min={1}
                      max={60}
                      value={autoLockMinutes}
                      onChange={(e) => setAutoLockMinutes(e.target.value)}
                      className="glass bg-black/50"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Button 
            className="w-full h-14 rounded-xl text-white font-bold bg-primary hover:bg-primary/90"
            onClick={handleSave}
          >
            <Save className="w-5 h-5 mr-2" />
            Einstellungen speichern
          </Button>
        </div>

        {/* Data Management */}
        <div className="space-y-3 pt-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2 text-red-400">Gefahrenzone</h3>
          <Card className="glass-lg border-red-500/20 overflow-hidden rounded-3xl p-1 bg-red-950/10">
            <CardContent className="p-4 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-red-500/20 flex items-center justify-center">
                  <Database className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <div className="text-base font-bold text-white mb-0.5">Daten zurücksetzen</div>
                  <div className="text-xs font-medium text-gray-400">Löscht alle gespeicherten Daten lokal.</div>
                </div>
              </div>
              <Button 
                variant="destructive" 
                className="w-full font-bold"
                onClick={handleClearData}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Alle Daten löschen
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>
    </Layout>
  );
}

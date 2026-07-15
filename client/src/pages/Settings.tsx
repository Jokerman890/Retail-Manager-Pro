import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Lock, Save, Trash2, Database, Download, Upload, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function Settings() {
  const { toast } = useToast();
  const { state, dispatch } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [pin, setPin] = useState(state.settings.pin);
  const [isPinEnabled, setIsPinEnabled] = useState(state.settings.isPinEnabled);
  const [autoLockMinutes, setAutoLockMinutes] = useState(state.settings.autoLockMinutes.toString());
  const [checkDispenseLimit, setCheckDispenseLimit] = useState(state.settings.checkDispenseLimit ?? true);

  useEffect(() => {
    setPin(state.settings.pin);
    setIsPinEnabled(state.settings.isPinEnabled);
    setAutoLockMinutes(state.settings.autoLockMinutes.toString());
    setCheckDispenseLimit(state.settings.checkDispenseLimit ?? true);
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
        autoLockMinutes: parseInt(autoLockMinutes) || 5,
        checkDispenseLimit
      } 
    });
    toast({ title: "Gespeichert", description: "Sicherheitseinstellungen wurden aktualisiert." });
  };

  const handleExportData = () => {
    try {
      const dataStr = JSON.stringify(state);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rechner_pro_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({ title: "Export erfolgreich", description: "Deine Daten wurden als JSON-Datei heruntergeladen." });
    } catch (err) {
      toast({ title: "Export fehlgeschlagen", description: "Ein Fehler ist aufgetreten.", variant: "destructive" });
    }
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (importedData && typeof importedData === 'object' && 'products' in importedData) {
          if (confirm("Möchtest du wirklich alle aktuellen Daten mit dem Backup überschreiben?")) {
            localStorage.setItem("rechner_pro_state_v1", JSON.stringify(importedData));
            window.location.reload();
          }
        } else {
          throw new Error("Ungültiges Format");
        }
      } catch (err) {
        toast({ title: "Import fehlgeschlagen", description: "Die Datei scheint kein gültiges Backup zu sein.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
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
        <motion.div 
          className="space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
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
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-4 space-y-4 bg-white/5 border-b border-white/5"
                >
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
                </motion.div>
              )}

              <div className="flex items-center justify-between p-4 bg-black/10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-orange-500/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">Abgabelimit Warnung</div>
                    <div className="text-xs font-medium text-gray-400">Gesetzliches Tageslimit (25g) prüfen</div>
                  </div>
                </div>
                <Switch checked={checkDispenseLimit} onCheckedChange={setCheckDispenseLimit} />
              </div>
            </CardContent>
          </Card>
          
          <Button 
            className="w-full h-14 rounded-xl text-white font-bold bg-primary hover:bg-primary/90"
            onClick={handleSave}
          >
            <Save className="w-5 h-5 mr-2" />
            Einstellungen speichern
          </Button>
        </motion.div>

        {/* Backup & Export */}
        <motion.div 
          className="space-y-3 pt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Daten & Backup</h3>
          <Card className="glass-lg border-white/5 overflow-hidden rounded-3xl p-1">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                  <Database className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="text-base font-bold text-white mb-0.5">Lokales Backup</div>
                  <div className="text-xs font-medium text-gray-400">Exportiere oder importiere deine Daten</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  className="font-bold h-12 rounded-xl glass border-white/10 hover:bg-white/10 text-white"
                  onClick={handleExportData}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Exportieren
                </Button>
                
                <Button 
                  variant="outline" 
                  className="font-bold h-12 rounded-xl glass border-white/10 hover:bg-white/10 text-white"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Importieren
                </Button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImportData} 
                  accept=".json" 
                  className="hidden" 
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Data Management (Danger Zone) */}
        <motion.div 
          className="space-y-3 pt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2 text-red-400">Gefahrenzone</h3>
          <Card className="glass-lg border-red-500/20 overflow-hidden rounded-3xl p-1 bg-red-950/10">
            <CardContent className="p-4 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-red-500/20 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <div className="text-base font-bold text-white mb-0.5">Daten zurücksetzen</div>
                  <div className="text-xs font-medium text-gray-400">Löscht alle gespeicherten Daten lokal.</div>
                </div>
              </div>
              <Button 
                variant="destructive" 
                className="w-full font-bold h-12 rounded-xl"
                onClick={handleClearData}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Alle Daten löschen
              </Button>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </Layout>
  );
}

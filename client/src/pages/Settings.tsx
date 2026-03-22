import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Bell, Lock, Palette, Download, Shield, Eye, Smartphone, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();

  const handleSave = () => {
    toast({ title: "Gespeichert", description: "Einstellungen wurden aktualisiert." });
  };

  return (
    <Layout title="Einstellungen">
      <div className="p-4 space-y-6 animate-fadeInUp pb-24 max-w-2xl mx-auto">
        
        {/* Security & Access */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Sicherheit & Zugriff</h3>
          <Card className="glass-sm border-white/10 overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">App mit PIN sperren</div>
                    <div className="text-xs text-gray-400">PIN beim Öffnen abfragen</div>
                  </div>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Smartphone className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">Face ID / Touch ID</div>
                    <div className="text-xs text-gray-400">Biometrischer Login</div>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-500/20 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-slate-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">Privacy-Modus</div>
                    <div className="text-xs text-gray-400">Beträge im Dashboard verbergen</div>
                  </div>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Appearance & Behavior */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Darstellung</h3>
          <Card className="glass-sm border-white/10 overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-500/20 flex items-center justify-center">
                    <Palette className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">Dark Mode</div>
                    <div className="text-xs text-gray-400">Standard für dieses Design</div>
                  </div>
                </div>
                <Switch defaultChecked disabled />
              </div>
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">Animationen reduzieren</div>
                    <div className="text-xs text-gray-400">Für ältere Geräte optimieren</div>
                  </div>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">Erinnerungen</div>
                    <div className="text-xs text-gray-400">Push-Nachrichten für Schulden</div>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data & Backup */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Daten</h3>
          <Card className="glass-sm border-white/10 overflow-hidden">
            <CardContent className="p-4">
              <div className="flex flex-col gap-3">
                <Button variant="outline" className="w-full glass border-white/10 justify-start gap-3 h-12" onClick={handleSave}>
                  <Download className="w-4 h-4 text-gray-400" />
                  <span>Backup exportieren (CSV)</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="pt-4 text-center">
          <p className="text-xs text-gray-500">Rechner App v1.0</p>
          <p className="text-[10px] text-gray-600 mt-1">Made for small businesses</p>
        </div>

      </div>
    </Layout>
  );
}

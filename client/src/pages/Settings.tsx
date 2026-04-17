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
      <div className="p-4 space-y-6 animate-fadeInUp pb-32 max-w-2xl mx-auto">
        
        {/* Security & Access */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Sicherheit & Zugriff</h3>
          <Card className="glass-lg border-white/5 overflow-hidden rounded-3xl p-1">
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/20 flex items-center justify-center shadow-inner">
                    <Lock className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">App mit PIN sperren</div>
                    <div className="text-xs font-medium text-gray-400">PIN beim Öffnen abfragen</div>
                  </div>
                </div>
                <Switch className="data-[state=checked]:bg-primary" />
              </div>
              <div className="flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/20 flex items-center justify-center shadow-inner">
                    <Smartphone className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">Face ID / Touch ID</div>
                    <div className="text-xs font-medium text-gray-400">Biometrischer Login</div>
                  </div>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-primary" />
              </div>
              <div className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-slate-500/20 flex items-center justify-center shadow-inner">
                    <Shield className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">Privacy-Modus</div>
                    <div className="text-xs font-medium text-gray-400">Beträge im Dashboard verbergen</div>
                  </div>
                </div>
                <Switch className="data-[state=checked]:bg-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Appearance & Behavior */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Darstellung</h3>
          <Card className="glass-lg border-white/5 overflow-hidden rounded-3xl p-1">
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-500/20 flex items-center justify-center shadow-inner">
                    <Palette className="w-5 h-5 text-zinc-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">Dark Mode</div>
                    <div className="text-xs font-medium text-gray-400">Standard für dieses Design</div>
                  </div>
                </div>
                <Switch defaultChecked disabled className="opacity-50" />
              </div>
              <div className="flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 flex items-center justify-center shadow-inner">
                    <Zap className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">Animationen reduzieren</div>
                    <div className="text-xs font-medium text-gray-400">Für ältere Geräte optimieren</div>
                  </div>
                </div>
                <Switch className="data-[state=checked]:bg-primary" />
              </div>
              <div className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center shadow-inner">
                    <Bell className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white mb-0.5">Erinnerungen</div>
                    <div className="text-xs font-medium text-gray-400">Push-Nachrichten für Schulden</div>
                  </div>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data & Backup */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Daten</h3>
          <Card className="glass-lg border-white/5 overflow-hidden rounded-3xl p-1">
            <CardContent className="p-3">
              <div className="flex flex-col gap-3">
                <Button variant="outline" className="w-full glass border-white/5 justify-start gap-4 h-14 rounded-2xl hover:bg-white/10" onClick={handleSave}>
                  <Download className="w-5 h-5 text-gray-400" />
                  <span className="text-base font-bold text-white">Backup exportieren (CSV)</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="pt-6 text-center pb-8">
          <p className="text-sm font-bold text-gray-500 tracking-widest uppercase">Rest-Express v1.0</p>
          <p className="text-xs font-medium text-gray-600 mt-1">iOS 26 Design System</p>
        </div>

      </div>
    </Layout>
  );
}

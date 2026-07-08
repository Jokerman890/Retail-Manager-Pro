import { useState, useEffect } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Lock, Delete } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function LockScreen({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useStore();
  const { toast } = useToast();
  const [pin, setPin] = useState("");

  if (!state.settings.isPinEnabled || state.isUnlocked) {
    return <>{children}</>;
  }

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === state.settings.pin) {
        dispatch({ type: "UNLOCK", pin });
        setPin("");
      } else {
        toast({ title: "Falscher PIN", variant: "destructive" });
        setPin("");
        navigator.vibrate?.([100, 100, 100]);
      }
    }
  }, [pin, state.settings.pin, dispatch, toast]);

  return (
    <div className="fixed inset-0 z-50 bg-[#090a0f] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        <div className="w-20 h-20 rounded-full bg-blue-500/20 flex items-center justify-center mb-4">
          <Lock className="w-10 h-10 text-blue-400" />
        </div>
        <h2 className="text-3xl font-black text-white">Business Bereich</h2>
        <p className="text-gray-400 font-medium text-center">Bitte PIN eingeben, um fortzufahren.</p>
        
        <div className="flex gap-4 my-4">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-6 h-6 rounded-full border-2 transition-all ${
                i < pin.length ? "bg-white border-white scale-110" : "border-gray-600"
              }`} 
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 w-full mt-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <Button
              key={num}
              variant="outline"
              className="h-20 text-3xl font-bold rounded-2xl glass border-white/10 text-white hover:bg-white/10"
              onClick={() => handleKeyPress(num.toString())}
            >
              {num}
            </Button>
          ))}
          <div />
          <Button
            variant="outline"
            className="h-20 text-3xl font-bold rounded-2xl glass border-white/10 text-white hover:bg-white/10"
            onClick={() => handleKeyPress("0")}
          >
            0
          </Button>
          <Button
            variant="ghost"
            className="h-20 rounded-2xl text-gray-400 hover:text-white hover:bg-white/10"
            onClick={handleDelete}
          >
            <Delete className="w-8 h-8" />
          </Button>
        </div>
        
        <Button 
          variant="ghost" 
          className="mt-8 text-gray-500 font-bold"
          onClick={() => window.location.href = "/"}
        >
          Zurück zum Taschenrechner
        </Button>
      </div>
    </div>
  );
}

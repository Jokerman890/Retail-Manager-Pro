import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Lock, Delete, Divide, X, Minus, Plus, Equal } from "lucide-react";

export default function Calculator() {
  const [, setLocation] = useLocation();
  const [display, setDisplay] = useState("0");
  const [equation, setEquation] = useState("");
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [newNumber, setNewNumber] = useState(true);

  const formatNumber = (num: number) => {
    // Avoid floating point weirdness and format
    const str = parseFloat(num.toFixed(10)).toString();
    return str.replace(".", ",");
  };

  const handleNum = (num: string) => {
    if (newNumber) {
      setDisplay(num);
      setNewNumber(false);
    } else {
      setDisplay(display === "0" ? num : display + num);
    }
  };

  const handleComma = () => {
    if (newNumber) {
      setDisplay("0,");
      setNewNumber(false);
    } else if (!display.includes(",")) {
      setDisplay(display + ",");
    }
  };

  const handleOp = (op: string) => {
    const currentVal = parseFloat(display.replace(",", "."));
    
    if (prevValue === null) {
      setPrevValue(currentVal);
      setEquation(`${formatNumber(currentVal)} ${op}`);
    } else if (!newNumber) {
      const result = calculate(prevValue, currentVal, operator!);
      setPrevValue(result);
      setDisplay(formatNumber(result));
      setEquation(`${formatNumber(result)} ${op}`);
    } else {
      setEquation(`${formatNumber(prevValue)} ${op}`);
    }
    
    setOperator(op);
    setNewNumber(true);
  };

  const calculate = (a: number, b: number, op: string) => {
    switch (op) {
      case "+": return a + b;
      case "-": return a - b;
      case "×": return a * b;
      case "÷": return b !== 0 ? a / b : 0;
      default: return b;
    }
  };

  const handleEqual = () => {
    if (operator && prevValue !== null && !newNumber) {
      const currentVal = parseFloat(display.replace(",", "."));
      const result = calculate(prevValue, currentVal, operator);
      setDisplay(formatNumber(result));
      setEquation(`${formatNumber(prevValue)} ${operator} ${formatNumber(currentVal)} =`);
      setPrevValue(null);
      setOperator(null);
      setNewNumber(true);
    }
  };

  const handleClear = () => {
    setDisplay("0");
    setEquation("");
    setPrevValue(null);
    setOperator(null);
    setNewNumber(true);
  };

  const handlePercent = () => {
    const currentVal = parseFloat(display.replace(",", "."));
    setDisplay(formatNumber(currentVal / 100));
  };

  const handleSign = () => {
    if (display !== "0") {
      setDisplay(display.startsWith("-") ? display.slice(1) : "-" + display);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-[#090a0f] overflow-hidden w-full mx-auto relative max-w-md">
      
      {/* Top Bar - Switch to Business */}
      <div className="flex justify-end p-6 pt-safe">
        <Button 
          variant="outline" 
          className="glass border-white/10 rounded-full h-12 px-6 gap-2 text-white hover:bg-white/10 transition-all font-bold"
          onClick={() => setLocation("/dashboard")}
        >
          <Lock className="w-4 h-4 text-blue-400" />
          Business Bereich
        </Button>
      </div>

      {/* Display */}
      <div className="flex-1 flex flex-col justify-end p-8 pb-4 items-end">
        <div className="text-gray-400 h-8 text-xl font-medium tracking-wider mb-2">
          {equation}
        </div>
        <div className="text-white text-7xl font-black tracking-tighter truncate w-full text-right">
          {display}
        </div>
      </div>

      {/* Keypad */}
      <div className="p-4 pb-8 safe-area-pb">
        <div className="grid grid-cols-4 gap-3">
          <Button variant="outline" className="h-20 text-2xl font-black rounded-[24px] glass border-white/5 text-orange-400 hover:bg-white/10" onClick={handleClear}>C</Button>
          <Button variant="outline" className="h-20 text-2xl font-black rounded-[24px] glass border-white/5 text-gray-300 hover:bg-white/10" onClick={handleSign}>+/-</Button>
          <Button variant="outline" className="h-20 text-2xl font-black rounded-[24px] glass border-white/5 text-gray-300 hover:bg-white/10" onClick={handlePercent}>%</Button>
          <Button variant="outline" className={`h-20 text-3xl font-black rounded-[24px] border-none text-white transition-all ${operator === "÷" ? "bg-white text-primary" : "bg-primary hover:bg-primary/80"}`} onClick={() => handleOp("÷")}><Divide className="w-8 h-8" /></Button>

          {[7, 8, 9].map(num => (
            <Button key={num} variant="ghost" className="h-20 text-4xl font-bold rounded-[24px] text-white hover:bg-white/10" onClick={() => handleNum(num.toString())}>{num}</Button>
          ))}
          <Button variant="outline" className={`h-20 text-3xl font-black rounded-[24px] border-none text-white transition-all ${operator === "×" ? "bg-white text-primary" : "bg-primary hover:bg-primary/80"}`} onClick={() => handleOp("×")}><X className="w-8 h-8" /></Button>

          {[4, 5, 6].map(num => (
            <Button key={num} variant="ghost" className="h-20 text-4xl font-bold rounded-[24px] text-white hover:bg-white/10" onClick={() => handleNum(num.toString())}>{num}</Button>
          ))}
          <Button variant="outline" className={`h-20 text-3xl font-black rounded-[24px] border-none text-white transition-all ${operator === "-" ? "bg-white text-primary" : "bg-primary hover:bg-primary/80"}`} onClick={() => handleOp("-")}><Minus className="w-8 h-8" /></Button>

          {[1, 2, 3].map(num => (
            <Button key={num} variant="ghost" className="h-20 text-4xl font-bold rounded-[24px] text-white hover:bg-white/10" onClick={() => handleNum(num.toString())}>{num}</Button>
          ))}
          <Button variant="outline" className={`h-20 text-3xl font-black rounded-[24px] border-none text-white transition-all ${operator === "+" ? "bg-white text-primary" : "bg-primary hover:bg-primary/80"}`} onClick={() => handleOp("+")}><Plus className="w-8 h-8" /></Button>

          <Button variant="ghost" className="h-20 text-4xl font-bold rounded-[24px] col-span-2 text-white hover:bg-white/10" onClick={() => handleNum("0")}>0</Button>
          <Button variant="ghost" className="h-20 text-4xl font-bold rounded-[24px] text-white hover:bg-white/10" onClick={handleComma}>,</Button>
          <Button variant="outline" className="h-20 text-3xl font-black rounded-[24px] border-none text-white bg-blue-500 hover:bg-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.4)]" onClick={handleEqual}><Equal className="w-8 h-8" /></Button>
        </div>
      </div>
    </div>
  );
}

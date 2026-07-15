import { Link, useLocation } from "wouter";
import { Calculator, ShoppingCart, Package, Users, Settings as SettingsIcon, Store, History, PackageMinus, Menu, X } from "lucide-react";
import { ReactNode, useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { LockScreen } from "./LockScreen";

import { motion } from "framer-motion";

export function Layout({ children, title }: { children: ReactNode; title: string }) {
  const [location] = useLocation();
  const { state, dispatch } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cartItemsCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems = [
    { href: "/dashboard", icon: Calculator, label: "Rechner", action: () => dispatch({ type: "LOCK" }) },
    { href: "/pos", icon: ShoppingCart, label: "Kasse", badge: cartItemsCount > 0 ? cartItemsCount : undefined },
    { href: "/shop", icon: Store, label: "Shop" },
    { href: "/traceability", icon: History, label: "Audit" },
    { href: "/settings", icon: SettingsIcon, label: "Menü" },
  ];

  const sidebarItems = [
    { href: "/dashboard", icon: Calculator, label: "Rechner", action: () => dispatch({ type: "LOCK" }) },
    { href: "/pos", icon: ShoppingCart, label: "Kasse", badge: cartItemsCount > 0 ? cartItemsCount : undefined },
    { href: "/shop", icon: Store, label: "Shop" },
    { href: "/inventory", icon: Package, label: "Lager" },
    { href: "/withdrawal", icon: PackageMinus, label: "Entnahme" },
    { href: "/debtors", icon: Users, label: "Kunden" },
    { href: "/products", icon: Store, label: "Artikel" },
    { href: "/traceability", icon: History, label: "Rückverfolgung" },
    { href: "/closing", icon: Calculator, label: "Tagesabschluss" },
    { href: "/settings", icon: SettingsIcon, label: "Einstellungen" },
  ];

  return (
    <LockScreen>
      <div className="flex h-[100dvh] bg-[#090a0f] overflow-hidden w-full relative">
        
        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            className="fixed inset-0 z-[60] bg-black/60 lg:hidden flex flex-col"
          >
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <span className="text-xl font-black text-white">Rechner Pro</span>
              <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="text-white">
                <X className="w-8 h-8" />
              </Button>
            </div>
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 400, damping: 30 }}
              className="flex-1 overflow-y-auto p-4 space-y-2"
            >
              {sidebarItems.map((item, i) => {
                const Icon = item.icon;
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href} onClick={() => { setIsMobileMenuOpen(false); item.action?.(); }}>
                    <motion.div 
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.1 + (i * 0.05) }}
                      className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${isActive ? "bg-primary/20 text-primary border border-primary/30" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}
                    >
                      <Icon className="w-6 h-6" />
                      <span className="font-bold text-lg">{item.label}</span>
                    </motion.div>
                  </Link>
                );
              })}
            </motion.div>
          </motion.div>
        )}

        {/* Sidebar (Desktop) */}
        <div className="hidden lg:flex w-64 flex-col border-r border-white/5 bg-black/20 backdrop-blur-xl z-10">
          <div className="p-6">
            <h1 className="text-2xl font-black text-white tracking-tight">Rechner Pro</h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">Business Bereich</p>
          </div>
          <div className="flex-1 overflow-y-auto px-4 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href} onClick={item.action}>
                  <div className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group ${isActive ? "bg-primary text-white shadow-[0_4px_20px_rgba(var(--primary),0.3)]" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}>
                    <motion.div
                      whileHover={{ scale: 1.15, rotate: [-5, 5, 0] }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                      <Icon className={`w-5 h-5 transition-colors ${isActive ? "text-white" : "group-hover:text-white"}`} />
                    </motion.div>
                    <span className="font-bold text-sm">{item.label}</span>
                    {item.badge && (
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-auto bg-destructive text-white text-xs font-bold px-2 py-0.5 rounded-full"
                      >
                        {item.badge}
                      </motion.span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 relative">
          <header className="safe-area-pt z-10 flex-shrink-0 pt-safe px-4 pb-2 w-full flex items-center justify-between lg:hidden">
            <h1 className="text-3xl font-black tracking-tight text-white mt-2">{title}</h1>
            <Button variant="ghost" size="icon" className="mt-2 text-white" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-8 h-8" />
            </Button>
          </header>
          
          <header className="hidden lg:block safe-area-pt z-10 flex-shrink-0 px-8 py-6 w-full">
            <h1 className="text-4xl font-black tracking-tight text-white">{title}</h1>
          </header>

          <main className="flex-1 overflow-y-auto overflow-x-hidden relative pb-32 lg:pb-8 lg:px-4">
            {children}
          </main>

          {/* Bottom Navigation (Mobile) */}
          <div className="fixed bottom-0 left-0 right-0 z-40 safe-area-pb pointer-events-none px-4 pb-6 w-full lg:hidden">
            <nav className="pointer-events-auto w-full glass-lg rounded-[2rem] border border-white/10 shadow-2xl shadow-black/50 overflow-hidden bg-black/80 backdrop-blur-2xl">
              <div className="flex justify-around items-center h-16 px-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.href;
                  
                  return (
                    <Link key={item.href} href={item.href} onClick={item.action} className={`flex flex-col items-center justify-center w-full h-full relative transition-all duration-300 ${isActive ? "text-white" : "text-gray-500 hover:text-gray-300"}`}>
                        <motion.div 
                          className="relative flex flex-col items-center gap-1"
                          whileTap={{ scale: 0.9 }}
                          animate={isActive ? { y: -2 } : { y: 0 }}
                        >
                          <Icon className={`h-6 w-6 transition-all duration-300 ${isActive ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
                          {item.badge && (
                            <motion.span 
                              initial={{ scale: 0 }} 
                              animate={{ scale: 1 }} 
                              className="absolute -top-1.5 -right-2 bg-destructive text-white text-[10px] font-bold h-[18px] min-w-[18px] px-1 flex items-center justify-center rounded-full shadow-sm shadow-destructive/50 border border-white/20"
                            >
                              {item.badge}
                            </motion.span>
                          )}
                        </motion.div>
                        {isActive && (
                          <motion.div 
                            layoutId="activeTab"
                            className="absolute -bottom-2 w-1 h-1 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" 
                          />
                        )}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </div>
        </div>
      </div>
    </LockScreen>
  );
}

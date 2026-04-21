import { Link, useLocation } from "wouter";
import { Home, ShoppingCart, Package, Users, Settings as SettingsIcon, Store } from "lucide-react";
import { ReactNode } from "react";
import { useStore } from "@/lib/store";

export function Layout({ children, title }: { children: ReactNode; title: string }) {
  const [location] = useLocation();
  const { state } = useStore();

  const cartItemsCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/shop", icon: Store, label: "Shop" },
    { href: "/pos", icon: ShoppingCart, label: "Kasse", badge: cartItemsCount > 0 ? cartItemsCount : undefined },
    { href: "/inventory", icon: Package, label: "Lager" },
    { href: "/debtors", icon: Users, label: "Kunden" },
    { href: "/products", icon: Store, label: "Artikel" },
    { href: "/settings", icon: SettingsIcon, label: "Menü" },
  ];

  return (
    <div className="flex flex-col h-[100dvh] bg-background overflow-hidden w-full mx-auto relative">
      {/* Top Bar - Glass */}
      <header className="safe-area-pt z-10 flex-shrink-0 pt-safe px-4 pb-2 max-w-6xl mx-auto w-full">
        <h1 className="text-3xl font-black tracking-tight text-white mt-2">{title}</h1>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative pb-32">
        {children}
      </main>

      {/* Bottom Navigation - Floating Glass Pill */}
      <div className="fixed bottom-0 left-0 right-0 z-50 safe-area-pb pointer-events-none px-4 pb-6 max-w-md mx-auto w-full">
        <nav className="pointer-events-auto w-full glass-lg rounded-[2rem] border border-white/10 shadow-2xl shadow-black/50 overflow-hidden">
          <div className="flex justify-around items-center h-16 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center w-full h-full relative transition-all duration-300 ${isActive ? "text-white" : "text-gray-500 hover:text-gray-300"}`}>
                    <div className="relative flex flex-col items-center gap-1">
                      <Icon className={`h-6 w-6 transition-all duration-300 ${isActive ? "scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
                      {item.badge && (
                        <span className="absolute -top-1.5 -right-2 bg-destructive text-white text-[10px] font-bold h-[18px] min-w-[18px] px-1 flex items-center justify-center rounded-full shadow-sm shadow-destructive/50 border border-white/20">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <div className="absolute -bottom-2 w-1 h-1 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                    )}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

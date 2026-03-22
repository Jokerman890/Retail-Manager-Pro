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
    { href: "/pos", icon: ShoppingCart, label: "Kasse", badge: cartItemsCount > 0 ? cartItemsCount : undefined },
    { href: "/inventory", icon: Package, label: "Lager" },
    { href: "/debtors", icon: Users, label: "Kunden" },
    { href: "/products", icon: Store, label: "Artikel" },
    { href: "/settings", icon: SettingsIcon, label: "Menü" },
  ];

  return (
    <div className="flex flex-col h-[100dvh] bg-background overflow-hidden w-full mx-auto shadow-2xl relative">
      {/* Top Bar - Glass */}
      <header className="safe-area-pt glass-lg border-b border-white/10 z-10 flex-shrink-0">
        <div className="h-14 flex items-center px-4 max-w-6xl mx-auto w-full">
          <h1 className="text-lg font-bold gradient-text">{title}</h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative pb-20">
        {children}
      </main>

      {/* Bottom Navigation - Glass */}
      <nav className="safe-area-pb fixed bottom-0 w-full glass-lg border-t border-white/10 z-50">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link key={item.href} href={item.href}>
                <a className={`flex flex-col items-center justify-center w-full h-full relative transition-all duration-300 ${isActive ? "text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400" : "text-gray-400 hover:text-gray-300"}`}>
                  <div className="relative">
                    <Icon className={`h-6 w-6 mb-1 ${isActive ? "text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
                    {item.badge && (
                      <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] font-bold h-4 min-w-[16px] px-1 flex items-center justify-center rounded-full glow-accent">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium">{item.label}</span>
                </a>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

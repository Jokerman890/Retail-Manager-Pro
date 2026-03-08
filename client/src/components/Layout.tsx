import { Link, useLocation } from "wouter";
import { Home, ShoppingCart, Package, Users } from "lucide-react";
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
  ];

  return (
    <div className="flex flex-col h-[100dvh] bg-background overflow-hidden w-full max-w-md mx-auto shadow-2xl relative">
      {/* Top Bar */}
      <header className="safe-area-pt bg-card text-card-foreground shadow-sm z-10 flex-shrink-0">
        <div className="h-14 flex items-center px-4">
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="safe-area-pb absolute bottom-0 w-full bg-card border-t border-border z-20">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link key={item.href} href={item.href}>
                <a className={`flex flex-col items-center justify-center w-full h-full relative ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                  <div className="relative">
                    <Icon className="h-6 w-6 mb-1" strokeWidth={isActive ? 2.5 : 2} />
                    {item.badge && (
                      <span className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-[10px] font-bold h-4 min-w-[16px] px-1 flex items-center justify-center rounded-full">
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

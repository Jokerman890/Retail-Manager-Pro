import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { StoreProvider } from "@/lib/store";
import NotFound from "@/pages/not-found";

import Calculator from "@/pages/Calculator";
import Dashboard from "@/pages/Dashboard";
import POS from "@/pages/POS";
import Inventory from "@/pages/Inventory";
import Debtors from "@/pages/Debtors";
import DebtorDetail from "@/pages/DebtorDetail";
import Products from "@/pages/Products";
import Settings from "@/pages/Settings";
import Shop from "@/pages/Shop";
import Traceability from "@/pages/Traceability";
import Withdrawal from "@/pages/Withdrawal";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Calculator}/>
      <Route path="/dashboard" component={Dashboard}/>
      <Route path="/shop" component={Shop}/>
      <Route path="/pos" component={POS}/>
      <Route path="/inventory" component={Inventory}/>
      <Route path="/debtors" component={Debtors}/>
      <Route path="/debtor/:id" component={DebtorDetail}/>
      <Route path="/products" component={Products}/>
      <Route path="/settings" component={Settings}/>
      <Route path="/traceability" component={Traceability}/>
      <Route path="/withdrawal" component={Withdrawal}/>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <TooltipProvider>
          <div className="bg-[#090a0f] min-h-[100dvh] flex items-center justify-center font-sans">
            <Toaster />
            <Router />
          </div>
        </TooltipProvider>
      </StoreProvider>
    </QueryClientProvider>
  );
}

export default App;

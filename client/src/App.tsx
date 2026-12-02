import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import { useEffect, useState, type ReactNode } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import PortalGate from "./pages/PortalGate";
import MinistryDashboard from "./pages/ministry/Dashboard";
import MinistryTasks from "./pages/ministry/Tasks";
import MinistryReports from "./pages/ministry/Reports";
import MinistryFinance from "./pages/ministry/Finance";
import SectorDashboard from "./pages/sector/Dashboard";
import SectorTasks from "./pages/sector/Tasks";
import SectorReports from "./pages/sector/Reports";
import SectorFinance from "./pages/sector/Finance";
import PortalLogin from "./pages/PortalLogin";
import OperationsCenter from "./pages/sector/OperationsCenter";
import DiscordSettings from "./pages/sector/DiscordSettings";

function ProtectedPortal({ portal, children }: { portal: "ministry" | "sector"; children: ReactNode }) {
  const [, navigate] = useLocation();
  const [authorized, setAuthorized] = useState(() => typeof window !== "undefined" && sessionStorage.getItem(`iaa-auth-${portal}`) === "1");
  useEffect(() => {
    const allowed = sessionStorage.getItem(`iaa-auth-${portal}`) === "1";
    setAuthorized(allowed);
    if (!allowed) navigate(`/login?role=${portal}`);
  }, [navigate, portal]);
  return authorized ? <>{children}</> : <div className="min-h-screen" />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={PortalGate} />
      <Route path="/login" component={PortalLogin} />
      <Route path="/ministry">{() => <ProtectedPortal portal="ministry"><MinistryDashboard /></ProtectedPortal>}</Route>
      <Route path="/ministry/tasks">{() => <ProtectedPortal portal="ministry"><MinistryTasks /></ProtectedPortal>}</Route>
      <Route path="/ministry/reports">{() => <ProtectedPortal portal="ministry"><MinistryReports /></ProtectedPortal>}</Route>
      <Route path="/ministry/finance">{() => <ProtectedPortal portal="ministry"><MinistryFinance /></ProtectedPortal>}</Route>
      <Route path="/sector">{() => <ProtectedPortal portal="sector"><SectorDashboard /></ProtectedPortal>}</Route>
      <Route path="/sector/tasks">{() => <ProtectedPortal portal="sector"><SectorTasks /></ProtectedPortal>}</Route>
      <Route path="/sector/reports">{() => <ProtectedPortal portal="sector"><SectorReports /></ProtectedPortal>}</Route>
      <Route path="/sector/operations">{() => <ProtectedPortal portal="sector"><OperationsCenter /></ProtectedPortal>}</Route>
      <Route path="/sector/settings">{() => <ProtectedPortal portal="sector"><DiscordSettings /></ProtectedPortal>}</Route>
      <Route path="/sector/finance">{() => <ProtectedPortal portal="sector"><SectorFinance /></ProtectedPortal>}</Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: "#100b07",
                border: "1px solid rgba(255,158,87,0.22)",
                color: "#f6ede2",
              },
            }}
          />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

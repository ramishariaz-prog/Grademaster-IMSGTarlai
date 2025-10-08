import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SelectedProfileProvider, useSelectedProfile } from "@/contexts/SelectedProfileContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import ViewResults from "@/pages/ViewResults";
import ManageClasses from "@/pages/ManageClasses";
import ManageSchools from "@/pages/ManageSchools";
import SelectProfile from "@/pages/SelectProfile";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { posthog } from "@/lib/posthog";

function ProtectedRoute({ component: Component, path }: { component: any; path: string }) {
  const { selectedProfile } = useSelectedProfile();
  
  if (!selectedProfile) {
    return <Redirect to="/select-profile" />;
  }
  
  return <Component />;
}

function Router() {
  const { selectedProfile } = useSelectedProfile();
  
  return (
    <Switch>
      <Route path="/select-profile" component={SelectProfile} />
      <Route path="/">
        {() => <ProtectedRoute component={Home} path="/" />}
      </Route>
      <Route path="/dashboard">
        {() => <ProtectedRoute component={Dashboard} path="/dashboard" />}
      </Route>
      <Route path="/results">
        {() => <ProtectedRoute component={ViewResults} path="/results" />}
      </Route>
      <Route path="/classes">
        {() => <ProtectedRoute component={ManageClasses} path="/classes" />}
      </Route>
      <Route path="/schools">
        {() => <ProtectedRoute component={ManageSchools} path="/schools" />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function TopBar() {
  const [location] = useLocation();
  const { selectedProfile } = useSelectedProfile();

  if (location === "/select-profile" || !selectedProfile) {
    return null;
  }

  return (
    <header className="flex items-center justify-between p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <h1 className="text-lg font-semibold md:text-xl">Teacher Result Tool</h1>
      </div>
      <ThemeToggle />
    </header>
  );
}

function AppContent() {
  const [location] = useLocation();
  const { selectedProfile } = useSelectedProfile();

  useEffect(() => {
    posthog.capture('$pageview', {
      $current_url: window.location.origin + window.location.pathname,
      $pathname: window.location.pathname,
    });
  }, [location]);

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  if (location === "/select-profile" || !selectedProfile) {
    return (
      <div className="min-h-screen bg-background">
        <Router />
      </div>
    );
  }

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <TopBar />
          <main className="flex-1 overflow-y-auto">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SelectedProfileProvider>
          <AppContent />
        </SelectedProfileProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

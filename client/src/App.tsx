import { Switch, Route, Link, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SelectedProfileProvider, useSelectedProfile } from "@/contexts/SelectedProfileContext";
import Home from "@/pages/Home";
import ViewResults from "@/pages/ViewResults";
import ManageClasses from "@/pages/ManageClasses";
import ManageSchools from "@/pages/ManageSchools";
import SelectProfile from "@/pages/SelectProfile";
import NotFound from "@/pages/not-found";
import { Plus, FileText, Users, School, LogOut } from "lucide-react";
import { useEffect } from "react";
import { posthog } from "@/lib/posthog";
import { Button } from "@/components/ui/button";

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

function Navigation() {
  const [location, setLocation] = useLocation();
  const { selectedProfile, clearSelectedProfile } = useSelectedProfile();

  const isActive = (path: string) => location === path;

  const handleLogout = () => {
    clearSelectedProfile();
    setLocation("/select-profile");
  };

  if (location === "/select-profile" || !selectedProfile) {
    return null;
  }

  return (
    <nav className="border-b bg-card">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${
                isActive("/")
                  ? "bg-primary text-primary-foreground"
                  : "hover-elevate"
              }`}
              data-testid="link-new-result"
            >
              <Plus className="h-4 w-4" />
              <span className="font-medium">New Result</span>
            </Link>
            <Link
              href="/results"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${
                isActive("/results")
                  ? "bg-primary text-primary-foreground"
                  : "hover-elevate"
              }`}
              data-testid="link-view-results"
            >
              <FileText className="h-4 w-4" />
              <span className="font-medium">View Results</span>
            </Link>
            <Link
              href="/classes"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${
                isActive("/classes")
                  ? "bg-primary text-primary-foreground"
                  : "hover-elevate"
              }`}
              data-testid="link-manage-classes"
            >
              <Users className="h-4 w-4" />
              <span className="font-medium">Manage Classes</span>
            </Link>
            <Link
              href="/schools"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${
                isActive("/schools")
                  ? "bg-primary text-primary-foreground"
                  : "hover-elevate"
              }`}
              data-testid="link-manage-schools"
            >
              <School className="h-4 w-4" />
              <span className="font-medium">Manage Schools</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground" data-testid="text-profile-info">
              {selectedProfile.teacher.name} • {selectedProfile.school.name}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              data-testid="button-change-profile"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Change Profile
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  );
}

function AppContent() {
  const [location] = useLocation();

  useEffect(() => {
    posthog.capture('$pageview', {
      $current_url: window.location.origin + window.location.pathname,
      $pathname: window.location.pathname,
    });
  }, [location]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Router />
    </div>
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

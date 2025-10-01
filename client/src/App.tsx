import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";
import Home from "@/pages/Home";
import ViewResults from "@/pages/ViewResults";
import ManageClasses from "@/pages/ManageClasses";
import NotFound from "@/pages/not-found";
import { Plus, FileText, Users } from "lucide-react";
import { useEffect } from "react";
import { posthog } from "@/lib/posthog";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/results" component={ViewResults} />
      <Route path="/classes" component={ManageClasses} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Navigation() {
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    <nav className="border-b bg-card">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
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
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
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
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                isActive("/classes")
                  ? "bg-primary text-primary-foreground"
                  : "hover-elevate"
              }`}
              data-testid="link-manage-classes"
            >
              <Users className="h-4 w-4" />
              <span className="font-medium">Manage Classes</span>
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}

function App() {
  const [location] = useLocation();

  useEffect(() => {
    posthog.capture('$pageview', {
      $current_url: window.location.origin + window.location.pathname,
      $pathname: window.location.pathname,
    });
  }, [location]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

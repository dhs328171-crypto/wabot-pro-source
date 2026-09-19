import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Connection from "@/pages/connection";
import Messages from "@/pages/messages";
import Commands from "@/pages/commands";
import Contacts from "@/pages/contacts";
import Pricing from "@/pages/pricing";
import Templates from "@/pages/templates";
import Scheduler from "@/pages/scheduler";
import Broadcast from "@/pages/broadcast";
import SettingsPage from "@/pages/settings";
import BlockedPage from "@/pages/blocked";
import AdminPanel from "@/pages/admin";
import AnalyticsPage from "@/pages/analytics";
import NotificationsPage from "@/pages/notifications";
import WebhooksPage from "@/pages/webhooks";
import ApiKeysPage from "@/pages/api-keys";
import TeamPage from "@/pages/team";
import BillingPage from "@/pages/billing";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/connection" component={Connection} />
      <Route path="/messages" component={Messages} />
      <Route path="/commands" component={Commands} />
      <Route path="/contacts" component={Contacts} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/templates" component={Templates} />
      <Route path="/scheduler" component={Scheduler} />
      <Route path="/broadcast" component={Broadcast} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/blocked" component={BlockedPage} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/analytics" component={AnalyticsPage} />
      <Route path="/notifications" component={NotificationsPage} />
      <Route path="/webhooks" component={WebhooksPage} />
      <Route path="/api-keys" component={ApiKeysPage} />
      <Route path="/team" component={TeamPage} />
      <Route path="/billing" component={BillingPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;

import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardLayout from "@/components/layout/DashboardLayout";
import NotFound from "@/pages/not-found";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import Dashboard from "@/pages/dashboard/Dashboard";
import TemplateList from "@/pages/templates/TemplateList";
import SendMessage from "@/pages/messaging/SendMessage";
import BroadcastList from "@/pages/broadcast/BroadcastList";
import ContactList from "@/pages/contacts/ContactList";
import ApiSettings from "@/pages/settings/ApiSettings";
import AiSettings from "@/pages/settings/AiSettings";
import DomainSettings from "@/pages/settings/DomainSettings";
import SettingsIndex from "@/pages/settings/index";
import Home from "@/pages/Home";
import Pricing from "@/pages/Pricing";
import Features from "@/pages/Features";
import Contact from "@/pages/Contact";
import { useAuth } from "@/hooks/useAuth";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>;
  }
  
  if (!isAuthenticated) {
    window.location.href = "/login";
    return null;
  }
  
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Switch>
      {/* Public Pages */}
      <Route path="/" component={Home} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/features" component={Features} />
      <Route path="/contact" component={Contact} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      
      {/* Protected Dashboard Routes */}
      <Route path="/dashboard">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/templates">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <TemplateList />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>

      <Route path="/send-message">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <SendMessage />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>

      <Route path="/broadcasts">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <BroadcastList />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/settings">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <SettingsIndex />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>

      <Route path="/contacts">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <ContactList />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>

      <Route path="/settings/api">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <ApiSettings />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>

      <Route path="/settings/ai">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <AiSettings />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/settings/domain">
        {() => (
          <ProtectedRoute>
            <DashboardLayout>
              <DomainSettings />
            </DashboardLayout>
          </ProtectedRoute>
        )}
      </Route>
      
      {/* Fallback 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <TooltipProvider>
      <Toaster />
      <AppRoutes />
    </TooltipProvider>
  );
}

export default App;

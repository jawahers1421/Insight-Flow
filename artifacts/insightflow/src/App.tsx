import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { useGetPreferences, getGetPreferencesQueryKey } from "@workspace/api-client-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Datasets from "@/pages/datasets";
import DatasetDetail from "@/pages/datasets/detail";
import Dashboards from "@/pages/dashboards";
import DashboardDetail from "@/pages/dashboards/detail";
import Settings from "@/pages/settings";
import Layout from "@/components/layout";

const queryClient = new QueryClient();

function AppContent() {
  const { i18n } = useTranslation();
  const { data: preferences } = useGetPreferences({ query: { queryKey: getGetPreferencesQueryKey() } });
  const { setTheme } = useTheme();

  useEffect(() => {
    if (preferences) {
      i18n.changeLanguage(preferences.language);
      const isAr = preferences.language === "ar";
      document.documentElement.dir = isAr ? "rtl" : "ltr";
      document.documentElement.lang = preferences.language;
      setTheme(preferences.theme);
    }
  }, [preferences, i18n, setTheme]);

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route>
        <Layout>
          <Switch>
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/datasets" component={Datasets} />
            <Route path="/datasets/:id" component={DatasetDetail} />
            <Route path="/dashboards" component={Dashboards} />
            <Route path="/dashboards/:id" component={DashboardDetail} />
            <Route path="/settings" component={Settings} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="insightflow-theme">
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppContent />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

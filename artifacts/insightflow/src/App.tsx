import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { useGetPreferences, getGetPreferencesQueryKey } from "@workspace/api-client-react";
import { useEffect, useRef } from "react";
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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

function applyLang(lang: string) {
  const isAr = lang === "ar";
  document.documentElement.dir = isAr ? "rtl" : "ltr";
  document.documentElement.lang = lang;
}

function AppContent() {
  const { i18n } = useTranslation();
  const { data: preferences } = useGetPreferences({ query: { queryKey: getGetPreferencesQueryKey() } });
  const { setTheme } = useTheme();
  const appliedLang = useRef<string | null>(null);
  const appliedTheme = useRef<string | null>(null);

  useEffect(() => {
    if (!preferences) return;
    if (appliedLang.current !== preferences.language) {
      appliedLang.current = preferences.language;
      i18n.changeLanguage(preferences.language);
      applyLang(preferences.language);
    }
    if (appliedTheme.current !== preferences.theme) {
      appliedTheme.current = preferences.theme;
      setTheme(preferences.theme);
    }
  }, [preferences?.language, preferences?.theme]);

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

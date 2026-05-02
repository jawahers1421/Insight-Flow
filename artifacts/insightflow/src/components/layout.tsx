import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/components/theme-provider";
import { useGetPreferences, useUpdatePreferences, getGetPreferencesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Database, PanelLeft, Settings, Moon, Sun, Globe, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [location] = useLocation();
  const queryClient = useQueryClient();
  const { data: preferences } = useGetPreferences({ query: { queryKey: getGetPreferencesQueryKey() } });
  const updatePreferences = useUpdatePreferences();

  const isRtl = i18n.language === "ar";

  const navItems = [
    { path: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { path: "/datasets", label: t("nav.datasets"), icon: Database },
    { path: "/dashboards", label: t("nav.dashboards"), icon: PanelLeft },
    { path: "/settings", label: t("nav.settings"), icon: Settings },
  ];

  const toggleLanguage = () => {
    const newLang = i18n.language === "en" ? "ar" : "en";
    i18n.changeLanguage(newLang);
    document.documentElement.dir = newLang === "ar" ? "rtl" : "ltr";
    updatePreferences.mutate({ language: newLang as "en" | "ar" }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetPreferencesQueryKey() }),
    });
  };

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    updatePreferences.mutate({ theme: newTheme as "light" | "dark" });
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col border-e border-border bg-sidebar transition-all duration-200 shrink-0",
          sidebarOpen ? "w-56" : "w-14"
        )}
      >
        {/* Logo area */}
        <div className="flex items-center gap-3 px-3 py-4 border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <span className="text-primary-foreground font-bold text-sm">IF</span>
          </div>
          {sidebarOpen && (
            <span className="font-semibold text-sidebar-foreground text-sm truncate">
              {t("common.insightFlow")}
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-1">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link key={path} href={path}>
              <div
                className={cn(
                  "flex items-center gap-3 px-2 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors",
                  location === path
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {sidebarOpen && <span className="truncate">{label}</span>}
              </div>
            </Link>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="p-2 border-t border-sidebar-border space-y-1">
          <button
            onClick={toggleTheme}
            className={cn(
              "flex items-center gap-3 px-2 py-2 rounded-md text-sm font-medium w-full transition-colors",
              "text-sidebar-foreground hover:bg-sidebar-accent"
            )}
          >
            {theme === "dark" ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
            {sidebarOpen && <span>{theme === "dark" ? t("settings.light") : t("settings.dark")}</span>}
          </button>
          <button
            onClick={toggleLanguage}
            className={cn(
              "flex items-center gap-3 px-2 py-2 rounded-md text-sm font-medium w-full transition-colors",
              "text-sidebar-foreground hover:bg-sidebar-accent"
            )}
          >
            <Globe className="h-4 w-4 shrink-0" />
            {sidebarOpen && <span>{i18n.language === "en" ? "العربية" : "English"}</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10 px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
          <div className="flex-1" />
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

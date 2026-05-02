import { useTranslation } from "react-i18next";
import {
  useGetPreferences,
  useUpdatePreferences,
  getGetPreferencesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/components/theme-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Globe, Palette, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const { data: preferences } = useGetPreferences({ query: { queryKey: getGetPreferencesQueryKey() } });
  const updatePreferences = useUpdatePreferences();
  const { toast } = useToast();
  const isRtl = i18n.language === "ar";

  const handleLanguageChange = (lang: "en" | "ar") => {
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    updatePreferences.mutate(
      { language: lang },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetPreferencesQueryKey() });
          toast({ title: t("settings.saved") });
        },
      }
    );
  };

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    updatePreferences.mutate(
      { theme: newTheme },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetPreferencesQueryKey() });
          toast({ title: t("settings.saved") });
        },
      }
    );
  };

  const languages = [
    { code: "en" as const, label: t("settings.english"), nativeLabel: "English" },
    { code: "ar" as const, label: t("settings.arabic"), nativeLabel: "العربية", rtl: true },
  ];
  const themes = [
    { value: "light" as const, label: t("settings.light") },
    { value: "dark" as const, label: t("settings.dark") },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("settings.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isRtl ? "إدارة تفضيلات اللغة والمظهر" : "Manage your language and appearance preferences"}
        </p>
      </div>

      {/* Language */}
      <Card className="border-card-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary" />
            {t("settings.language")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {languages.map(({ code, nativeLabel, rtl }) => {
              const active = i18n.language === code;
              return (
                <button
                  key={code}
                  onClick={() => handleLanguageChange(code)}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-xl border-2 transition-all text-start",
                    active
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-muted/30"
                  )}
                  dir={rtl ? "rtl" : "ltr"}
                >
                  <div>
                    <p className={cn("font-semibold text-foreground", rtl && "font-cairo")}>{nativeLabel}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{rtl ? "Right-to-left" : "Left-to-right"}</p>
                  </div>
                  {active && <Check className="h-4 w-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Theme */}
      <Card className="border-card-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            {t("settings.theme")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {themes.map(({ value, label }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  onClick={() => handleThemeChange(value)}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-xl border-2 transition-all text-start",
                    active
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-muted/30"
                  )}
                >
                  <div>
                    <p className="font-semibold text-foreground">{label}</p>
                    <div className={cn(
                      "w-24 h-4 rounded-sm mt-2 border",
                      value === "dark" ? "bg-slate-900 border-slate-700" : "bg-slate-50 border-slate-200"
                    )} />
                  </div>
                  {active && <Check className="h-4 w-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

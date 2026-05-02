import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useGetPreferences, useUpdatePreferences, getGetPreferencesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Globe, BarChart2, Zap, Moon, Sun, ArrowRight } from "lucide-react";

export default function Home() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const updatePreferences = useUpdatePreferences();
  const queryClient = useQueryClient();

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
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <nav className="px-6 py-4 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">IF</span>
          </div>
          <span className="font-bold text-lg text-foreground">{t("common.insightFlow")}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleLanguage} className="gap-2">
            <Globe className="h-4 w-4" />
            {i18n.language === "en" ? "العربية" : "English"}
          </Button>
          <Link href="/dashboard">
            <Button size="sm">{t("home.getStarted")}</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
          <Zap className="h-3.5 w-3.5" />
          <span>{i18n.language === "ar" ? "مدعوم بالذكاء الاصطناعي" : "AI-Powered Analytics"}</span>
        </div>

        <h1 className="text-5xl font-bold text-foreground leading-tight mb-6">
          {t("home.heroTitle")}
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
          {t("home.heroSubtitle")}
        </p>

        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button size="lg" className="gap-2 px-8">
              {t("home.getStarted")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/datasets">
            <Button size="lg" variant="outline" className="px-8">
              {i18n.language === "ar" ? "رفع بيانات" : "Upload Data"}
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-muted/30 border-t border-border">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Globe,
                title: t("home.features.bilingual"),
                desc: t("home.features.bilingualDesc"),
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Zap,
                title: t("home.features.smart"),
                desc: t("home.features.smartDesc"),
                color: "bg-secondary/10 text-secondary",
              },
              {
                icon: BarChart2,
                title: t("home.features.beautiful"),
                desc: t("home.features.beautifulDesc"),
                color: "bg-primary/10 text-primary",
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="flex flex-col gap-4 p-6 rounded-xl bg-card border border-card-border shadow-sm"
              >
                <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-border text-center text-sm text-muted-foreground">
        InsightFlow &copy; 2024
      </footer>
    </div>
  );
}

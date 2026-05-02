import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useGameState } from "@/hooks/useGameState";
import { motion } from "framer-motion";

export function Nav() {
  const { t, i18n } = useTranslation();
  const [location] = useLocation();
  const { gameState } = useGameState();

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === "en" ? "ar" : "en");
  };

  const xpToNextLevel = 100 - (gameState.xp % 100);
  const levelProgress = ((gameState.xp % 100) / 100) * 100;

  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/paths", label: t("nav.paths") },
    { href: "/challenges", label: t("nav.challenges") },
    { href: "/lab", label: t("nav.lab") },
    { href: "/assistant", label: t("nav.assistant") },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/">
          <span className="font-bold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent cursor-pointer">
            {t("appName")}
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <span
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  location === link.href
                    ? "bg-primary/20 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {link.label}
              </span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* XP Bar */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-primary">Lv.{gameState.level}</span>
              <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${levelProgress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
            <span className="text-xs text-muted-foreground">{gameState.xp} XP</span>
          </div>

          <button
            onClick={toggleLang}
            className="px-2 py-1 rounded-md text-xs font-semibold border border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all"
          >
            {t("common.switchLang")}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto">
        {navLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <span
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                location === link.href
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground"
              }`}
            >
              {link.label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
};

const BADGE_LABELS: Record<string, string> = {
  "list-master": "List Master",
  "type-wizard": "Type Wizard",
  "comprehension-hero": "Loop Hero",
  "pandas-cub": "Pandas Cub",
  "data-cleaner": "Data Cleaner",
  "sql-starter": "SQL Starter",
  "shape-shifter": "Shape Shifter",
  "chart-artist": "Chart Artist",
  "stats-guru": "Stats Guru",
  "groupby-master": "GroupBy Master",
};

export default function Home() {
  const { t } = useTranslation();
  const { gameState } = useGameState();
  const levelProgress = (gameState.xp % 100);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* Hero */}
        <motion.div
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/40 bg-primary/10 text-primary text-sm font-medium mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            {t("tagline")}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              {t("home.hero")}
            </span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            {t("home.heroSub")}
          </p>
          <Link href="/paths">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-block mt-2 px-8 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-lg shadow-lg shadow-primary/30 cursor-pointer"
            >
              {t("home.startBtn")}
            </motion.span>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { label: t("home.level"), value: gameState.level, color: "from-primary/30 to-primary/10", border: "border-primary/30" },
            { label: t("home.xp"), value: gameState.xp, color: "from-secondary/30 to-secondary/10", border: "border-secondary/30" },
            { label: t("home.streak"), value: gameState.streak, color: "from-accent/30 to-accent/10", border: "border-accent/30" },
            { label: t("home.badges"), value: gameState.badges.length, color: "from-yellow-500/30 to-yellow-500/10", border: "border-yellow-500/30" },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-2xl border ${stat.border} bg-gradient-to-br ${stat.color} p-4 text-center`}>
              <p className="text-3xl font-extrabold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1 font-medium">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Level Progress */}
        <motion.div
          custom={2}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-border/60 bg-card p-5"
        >
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-sm">{t("gamification.progress")} — {t("home.level")} {gameState.level}</span>
            <span className="text-xs text-muted-foreground">{levelProgress}/100 XP</span>
          </div>
          <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-accent"
              initial={{ width: 0 }}
              animate={{ width: `${levelProgress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{100 - levelProgress} XP to level {gameState.level + 1}</p>
        </motion.div>

        {/* Paths */}
        <motion.div
          custom={3}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-xl font-bold mb-4">{t("home.yourProgress")}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                key: "analyst",
                label: t("home.analyzeCard"),
                desc: t("home.analyzeDesc"),
                gradient: "from-primary/20 via-primary/5 to-transparent",
                border: "border-primary/40",
                glow: "shadow-primary/20",
              },
              {
                key: "engineer",
                label: t("home.engineerCard"),
                desc: t("home.engineerDesc"),
                gradient: "from-secondary/20 via-secondary/5 to-transparent",
                border: "border-secondary/40",
                glow: "shadow-secondary/20",
              },
            ].map((path) => (
              <Link key={path.key} href="/paths">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`rounded-2xl border ${path.border} bg-gradient-to-br ${path.gradient} p-6 cursor-pointer shadow-lg ${path.glow}`}
                >
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-3 ${
                    gameState.chosenPath === path.key
                      ? "bg-primary/30 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {gameState.chosenPath === path.key ? "ACTIVE" : "START"}
                  </div>
                  <h3 className="font-bold text-lg">{path.label}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{path.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Badges */}
        {gameState.badges.length > 0 && (
          <motion.div
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-xl font-bold mb-4">{t("home.badges")}</h2>
            <div className="flex flex-wrap gap-3">
              {gameState.badges.map((badge) => (
                <motion.div
                  key={badge}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 text-sm font-medium"
                >
                  <span>★</span>
                  {BADGE_LABELS[badge] ?? badge}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

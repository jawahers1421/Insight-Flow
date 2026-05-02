import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useGameState } from "@/hooks/useGameState";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4 } }),
};

const analystModules = [
  { id: "a1", titleEn: "Python Fundamentals", titleAr: "أساسيات Python", lessons: 3, minXp: 0 },
  { id: "a2", titleEn: "Data Structures", titleAr: "هياكل البيانات", lessons: 6, minXp: 50 },
  { id: "a3", titleEn: "Pandas & DataFrames", titleAr: "Pandas وDataFrames", lessons: 2, minXp: 150 },
  { id: "a4", titleEn: "Data Visualization", titleAr: "التصوير البياني", lessons: 8, minXp: 300 },
  { id: "a5", titleEn: "Statistics Basics", titleAr: "أساسيات الإحصاء", lessons: 7, minXp: 500 },
];

const engineerModules = [
  { id: "e1", titleEn: "SQL Fundamentals", titleAr: "أساسيات SQL", lessons: 2, minXp: 0 },
  { id: "e2", titleEn: "Database Design", titleAr: "تصميم قواعد البيانات", lessons: 7, minXp: 100 },
  { id: "e3", titleEn: "Data Pipelines", titleAr: "مسارات البيانات", lessons: 8, minXp: 250 },
  { id: "e4", titleEn: "Cloud Storage", titleAr: "التخزين السحابي", lessons: 6, minXp: 400 },
  { id: "e5", titleEn: "Streaming & Kafka", titleAr: "البث المباشر وKafka", lessons: 8, minXp: 600 },
];

function ModuleCard({
  module,
  index,
  pathId,
}: {
  module: typeof analystModules[0];
  index: number;
  pathId: "analyst" | "engineer";
}) {
  const { t, i18n } = useTranslation();
  const [, navigate] = useLocation();
  const isAr = i18n.language === "ar";
  const title = isAr ? module.titleAr : module.titleEn;

  return (
    <motion.button
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(`/lesson/${pathId}/${module.id}`)}
      className="w-full text-left flex items-center gap-4 p-4 rounded-xl border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer"
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm bg-gradient-to-br from-primary to-secondary text-white">
        {index + 1}
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{module.lessons} {t("paths.lessons")}</p>
      </div>

      <span className="text-accent font-medium text-lg">→</span>
    </motion.button>
  );
}

export default function Paths() {
  const { t, i18n } = useTranslation();
  const { gameState, setPath } = useGameState();

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold">{t("paths.title")}</h1>
          <p className="text-muted-foreground mt-2 text-sm">XP: {gameState.xp} — {t("home.level")} {gameState.level}</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
            <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/15 to-transparent p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">{t("paths.analyst")}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{t("paths.analystDesc")}</p>
                </div>
                <button
                  onClick={() => setPath("analyst")}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                    gameState.chosenPath === "analyst"
                      ? "bg-primary text-primary-foreground"
                      : "border border-primary/50 text-primary hover:bg-primary/10"
                  }`}
                >
                  {gameState.chosenPath === "analyst" ? "Active" : t("paths.chooseBtn")}
                </button>
              </div>
              <div className="space-y-2">
                {analystModules.map((mod, i) => (
                  <ModuleCard key={mod.id} module={mod} index={i} pathId="analyst" />
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
            <div className="rounded-2xl border border-secondary/40 bg-gradient-to-br from-secondary/15 to-transparent p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">{t("paths.engineer")}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{t("paths.engineerDesc")}</p>
                </div>
                <button
                  onClick={() => setPath("engineer")}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                    gameState.chosenPath === "engineer"
                      ? "bg-secondary text-secondary-foreground"
                      : "border border-secondary/50 text-secondary hover:bg-secondary/10"
                  }`}
                >
                  {gameState.chosenPath === "engineer" ? "Active" : t("paths.chooseBtn")}
                </button>
              </div>
              <div className="space-y-2">
                {engineerModules.map((mod, i) => (
                  <ModuleCard key={mod.id} module={mod} index={i} pathId="engineer" />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

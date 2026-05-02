import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";
import { challenges, type Challenge } from "@/data/challenges";

const LEVEL_COLORS = ["", "from-green-500/20", "from-blue-500/20", "from-primary/20", "from-orange-500/20", "from-red-500/20"];
const LEVEL_BORDERS = ["", "border-green-500/40", "border-blue-500/40", "border-primary/40", "border-orange-500/40", "border-red-500/40"];

function ChallengeModal({
  challenge,
  onClose,
  onComplete,
}: {
  challenge: Challenge;
  onClose: () => void;
  onComplete: (id: string, xp: number, badge?: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [selected, setSelected] = useState<string | null>(null);
  const [fillValue, setFillValue] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);

  const title = isAr ? challenge.titleAr : challenge.titleEn;
  const desc = isAr ? challenge.descAr : challenge.descEn;
  const hint = isAr ? challenge.hintAr : challenge.hintEn;

  const handleSubmit = () => {
    const answer = challenge.type === "fill-blank" ? fillValue.trim() : selected;
    if (!answer) return;
    const correct = answer.toLowerCase() === challenge.correctAnswer.toLowerCase();
    setResult(correct ? "correct" : "wrong");
    if (correct) {
      setTimeout(() => {
        onComplete(challenge.id, challenge.xpReward, challenge.badgeId);
        onClose();
      }, 1500);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs text-muted-foreground">{t("challenges.level")} {challenge.level}</span>
            <h2 className="text-xl font-bold mt-0.5">{title}</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-2xl leading-none ml-4">×</button>
        </div>

        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{desc}</p>

        {/* Options */}
        {challenge.type === "multiple-choice" && (
          <div className="grid grid-cols-2 gap-3 mb-6">
            {challenge.options?.map((opt) => (
              <button
                key={opt}
                onClick={() => result === null && setSelected(opt)}
                className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                  selected === opt
                    ? result === "correct"
                      ? "border-accent bg-accent/20 text-accent"
                      : result === "wrong"
                        ? "border-destructive bg-destructive/20 text-destructive"
                        : "border-primary bg-primary/20 text-primary"
                    : "border-border bg-muted/30 hover:border-primary/40"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {challenge.type === "fill-blank" && (
          <div className="mb-6">
            <input
              value={fillValue}
              onChange={(e) => setFillValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder={isAr ? "اكتب إجابتك..." : "Type your answer..."}
              className="w-full bg-muted/50 rounded-xl px-4 py-3 text-sm outline-none border border-border focus:border-primary/50 transition-colors"
            />
          </div>
        )}

        {/* Hint */}
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm"
          >
            {hint}
          </motion.div>
        )}

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`mb-4 p-3 rounded-xl text-sm font-semibold text-center ${
                result === "correct"
                  ? "bg-accent/20 border border-accent/40 text-accent"
                  : "bg-destructive/20 border border-destructive/40 text-destructive"
              }`}
            >
              {result === "correct"
                ? `${t("challenges.correct")} +${challenge.xpReward} XP!`
                : t("challenges.wrong")}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-3">
          <button
            onClick={() => setShowHint(true)}
            className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted/50 transition-colors"
          >
            {t("challenges.hint")}
          </button>
          <button
            onClick={handleSubmit}
            disabled={(!selected && !fillValue.trim()) || result === "correct"}
            className="flex-2 flex-grow py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm disabled:opacity-40 hover:opacity-90 transition-opacity"
          >
            {t("challenges.submit")}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ChallengesPage() {
  const { t, i18n } = useTranslation();
  const { gameState, completeChallenge } = useGameState();
  const [selected, setSelected] = useState<Challenge | null>(null);
  const isAr = i18n.language === "ar";

  const levels = [1, 2, 3, 4, 5];

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl md:text-4xl font-extrabold">{t("challenges.title")}</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {gameState.completedChallenges.length}/{challenges.length} completed
          </p>
        </motion.div>

        {levels.map((level) => {
          const levelChallenges = challenges.filter((c) => c.level === level);
          return (
            <motion.div
              key={level}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: level * 0.1 }}
            >
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                {t("challenges.level")} {level}
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {levelChallenges.map((c) => {
                  const done = gameState.completedChallenges.includes(c.id);
                  const title = isAr ? c.titleAr : c.titleEn;
                  return (
                    <motion.button
                      key={c.id}
                      whileHover={!done ? { scale: 1.02 } : {}}
                      whileTap={!done ? { scale: 0.98 } : {}}
                      onClick={() => !done && setSelected(c)}
                      className={`text-left p-4 rounded-2xl border bg-gradient-to-br ${LEVEL_COLORS[level]} to-transparent transition-all ${
                        done
                          ? "border-accent/40 opacity-80"
                          : `${LEVEL_BORDERS[level]} hover:shadow-lg cursor-pointer`
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          done ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground"
                        }`}>
                          {done ? t("challenges.completed") : `+${c.xpReward} XP`}
                        </span>
                        {done && <span className="text-accent text-lg">✓</span>}
                      </div>
                      <h3 className="font-bold text-sm">{title}</h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {isAr ? c.descAr : c.descEn}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <ChallengeModal
            challenge={selected}
            onClose={() => setSelected(null)}
            onComplete={completeChallenge}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

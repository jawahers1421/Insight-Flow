import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";
import { getLessonsForModule } from "@/data/lessons";
import type { LessonStep, Lesson } from "@/data/lessons";

// ── YouTube Video Player ──────────────────────────────────────────────

function VideoPlayer({ videoId, titleEn, titleAr, isAr }: {
  videoId: string;
  titleEn?: string;
  titleAr?: string;
  isAr: boolean;
}) {
  const [open, setOpen] = useState(false);
  const title = isAr ? (titleAr ?? titleEn) : (titleEn ?? titleAr);
  return (
    <div className="rounded-xl border border-border/50 overflow-hidden bg-card/40">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors group"
      >
        {/* YouTube icon */}
        <span className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center flex-shrink-0 shadow-sm">
          <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/>
          </svg>
        </span>
        <div className="flex-1 text-left">
          <p className="text-xs font-semibold text-foreground/80 leading-tight">
            {isAr ? "فيديو داعم" : "Supporting Video"}
          </p>
          {title && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{title}</p>
          )}
        </div>
        <span className={`text-muted-foreground transition-transform duration-300 text-sm ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
              <iframe
                className="absolute inset-0 w-full h-full"
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
                title={title ?? "Video"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="px-4 py-2 border-t border-border/30">
              <a
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-red-400 hover:text-red-300 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                {isAr ? "فتح في يوتيوب ↗" : "Open on YouTube ↗"}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Step renderers ────────────────────────────────────────────────────

function TextStep({ step, isAr }: { step: LessonStep; isAr: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
      <h2 className="text-xl font-bold">{isAr ? step.titleAr : step.titleEn}</h2>
      <p className="text-muted-foreground leading-relaxed text-base">
        {isAr ? step.contentAr : step.contentEn}
      </p>
    </motion.div>
  );
}

function CodeStep({ step, isAr }: { step: LessonStep; isAr: boolean }) {
  const [showOutput, setShowOutput] = useState(false);
  const output = isAr ? step.codeOutputAr : step.codeOutputEn;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
      {(step.titleEn || step.titleAr) && (
        <h2 className="text-xl font-bold">{isAr ? step.titleAr : step.titleEn}</h2>
      )}
      <div className="rounded-xl overflow-hidden border border-border/60">
        <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border/40">
          <span className="text-xs font-semibold text-muted-foreground">Python</span>
          <span className="text-xs text-primary font-medium">example</span>
        </div>
        <pre className="bg-[#1e2128] p-4 overflow-x-auto text-sm text-green-300 leading-relaxed">
          <code>{step.code}</code>
        </pre>
      </div>
      {output && (
        <div>
          <button
            onClick={() => setShowOutput(!showOutput)}
            className="text-xs px-3 py-1.5 rounded-lg border border-secondary/40 text-secondary hover:bg-secondary/10 transition-colors"
          >
            {showOutput ? (isAr ? "إخفاء الناتج" : "Hide Output") : (isAr ? "عرض الناتج" : "Show Output")}
          </button>
          <AnimatePresence>
            {showOutput && (
              <motion.pre
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 bg-[#0d1117] rounded-xl border border-border/40 p-4 text-sm text-gray-300 overflow-x-auto"
              >
                {output}
              </motion.pre>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

function QuizStep({
  step,
  isAr,
  onCorrect,
}: {
  step: LessonStep;
  isAr: boolean;
  onCorrect: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [shake, setShake] = useState(false);

  const correct = selected === step.correctAnswer;

  const handleSelect = (opt: string) => {
    if (answered && correct) return;
    setSelected(opt);
    setAnswered(true);
    const isCorrect = opt === step.correctAnswer;
    if (isCorrect) {
      setTimeout(onCorrect, 900);
    } else {
      setAttempts((a) => a + 1);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const handleRetry = () => {
    setSelected(null);
    setAnswered(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{isAr ? "اختبر نفسك" : "Quick Check"}</h2>
        {attempts > 0 && !correct && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-destructive/15 text-destructive font-medium">
            {isAr ? `محاولة ${attempts + 1}` : `Attempt ${attempts + 1}`}
          </span>
        )}
      </div>
      <p className="font-medium text-base">{isAr ? step.question?.ar : step.question?.en}</p>

      <motion.div
        animate={shake ? { x: [-6, 6, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {step.options?.map((opt) => {
          const isSelected = selected === opt;
          const isCorrectOpt = opt === step.correctAnswer;
          const showResult = answered && isSelected;
          return (
            <button
              key={opt}
              onClick={() => handleSelect(opt)}
              disabled={answered && correct}
              className={`p-3 rounded-xl border text-sm font-medium text-left transition-all ${
                !answered
                  ? "border-border/60 bg-muted/30 hover:border-primary/40 hover:bg-primary/5 cursor-pointer"
                  : showResult && isCorrectOpt
                    ? "border-accent bg-accent/20 text-accent"
                    : showResult && !isCorrectOpt
                      ? "border-destructive bg-destructive/20 text-destructive"
                      : answered && isCorrectOpt && correct
                        ? "border-accent bg-accent/20 text-accent"
                        : "border-border/30 bg-muted/10 opacity-40"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </motion.div>

      <AnimatePresence mode="wait">
        {answered && (
          <motion.div
            key={attempts}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-xl border text-sm leading-relaxed ${
              correct
                ? "bg-accent/10 border-accent/30 text-accent"
                : "bg-destructive/10 border-destructive/30 text-destructive"
            }`}
          >
            <p className="font-bold mb-1">
              {correct
                ? (isAr ? "✓ صحيح! أحسنت!" : "✓ Correct! Well done!")
                : (isAr ? "✗ ليس تماماً." : "✗ Not quite.")}
            </p>
            {correct
              ? <p>{isAr ? step.explanationAr : step.explanationEn}</p>
              : (
                <div className="flex items-center justify-between gap-3 mt-2">
                  <p className="text-xs opacity-80">
                    {isAr ? "راجع السؤال وحاول مجدداً." : "Review the question and try again."}
                  </p>
                  <button
                    onClick={handleRetry}
                    className="flex-shrink-0 px-4 py-1.5 rounded-lg bg-destructive/20 border border-destructive/40 text-destructive text-xs font-bold hover:bg-destructive/30 transition-colors"
                  >
                    {isAr ? "حاول مجدداً" : "Try Again"}
                  </button>
                </div>
              )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Module lessons list ───────────────────────────────────────────────

function ModuleLessons({
  moduleId, pathId, moduleTitleEn, moduleTitleAr, isAr,
}: {
  moduleId: string; pathId: string; moduleTitleEn: string; moduleTitleAr: string; isAr: boolean;
}) {
  const [, navigate] = useLocation();
  const { gameState } = useGameState();
  const moduleLessons = getLessonsForModule(moduleId);

  if (moduleLessons.length === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-4xl">🚧</p>
        <h2 className="text-xl font-bold">{isAr ? "قريباً!" : "Coming Soon!"}</h2>
        <p className="text-muted-foreground text-sm">
          {isAr
            ? "نحن نبني محتوى هذه الوحدة. تحقق مجدداً قريباً."
            : "We're building content for this module. Check back soon."}
        </p>
        <button
          onClick={() => navigate("/paths")}
          className="mt-4 px-5 py-2 rounded-xl border border-border/60 text-sm hover:border-primary/40 transition-colors"
        >
          {isAr ? "← رجوع للمسارات" : "← Back to Paths"}
        </button>
      </div>
    );
  }

  const completedCount = moduleLessons.filter((l) => gameState.completedLessons.includes(l.id)).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{isAr ? moduleTitleAr : moduleTitleEn}</h1>
        {completedCount > 0 && (
          <span className="text-xs font-semibold text-accent bg-accent/10 px-2.5 py-1 rounded-full border border-accent/20">
            {completedCount}/{moduleLessons.length} {isAr ? "مكتمل" : "done"}
          </span>
        )}
      </div>
      <p className="text-muted-foreground text-sm">{moduleLessons.length} {isAr ? "دروس" : "lessons"}</p>
      <div className="space-y-3">
        {moduleLessons.map((lesson, i) => {
          const isDone = gameState.completedLessons.includes(lesson.id);
          return (
          <motion.button
            key={lesson.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ scale: 1.015 }}
            onClick={() => navigate(`/lesson/${pathId}/${moduleId}/${lesson.id}`)}
            className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${
              isDone
                ? "border-accent/40 bg-accent/5 hover:border-accent/60"
                : "border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5"
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0 ${
              isDone ? "bg-accent" : "bg-gradient-to-br from-primary to-secondary"
            }`}>
              {isDone ? "✓" : lesson.order}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">{isAr ? lesson.titleAr : lesson.titleEn}</p>
              <p className="text-xs text-muted-foreground mt-0.5">+{lesson.xpReward} XP</p>
            </div>
            <span className="text-muted-foreground text-lg">→</span>
          </motion.button>
        );
        })}
      </div>
      <button
        onClick={() => navigate("/paths")}
        className="mt-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← {isAr ? "رجوع للمسارات" : "Back to Paths"}
      </button>
    </div>
  );
}

// ── Single lesson viewer ──────────────────────────────────────────────

function LessonViewer({ lesson, isAr }: { lesson: Lesson; isAr: boolean }) {
  const [, navigate] = useLocation();
  const { t } = useTranslation();
  const { completeLesson, gameState } = useGameState();
  const [stepIndex, setStepIndex] = useState(0);
  const [quizPassed, setQuizPassed] = useState(false);
  const [completed, setCompleted] = useState(false);

  const step = lesson.steps[stepIndex];
  const isLast = stepIndex === lesson.steps.length - 1;
  const isQuizStep = step.type === "quiz";
  const canAdvance = !isQuizStep || quizPassed;
  const alreadyDone = gameState.completedLessons.includes(lesson.id);

  const handleNext = () => {
    if (isLast) {
      if (!alreadyDone) {
        completeLesson(lesson.id, lesson.xpReward);
      }
      setCompleted(true);
    } else {
      setStepIndex((s) => s + 1);
      setQuizPassed(false);
    }
  };

  if (completed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-16 space-y-4"
      >
        <div className="text-5xl">🎉</div>
        <h2 className="text-2xl font-extrabold">{isAr ? "أحسنت!" : "Well Done!"}</h2>
        <p className="text-muted-foreground">{isAr ? "أكملت الدرس" : "Lesson complete"}</p>
        {!alreadyDone && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30 text-accent font-bold text-sm">
            +{lesson.xpReward} XP
          </div>
        )}
        <div className="flex gap-3 justify-center pt-2">
          <button
            onClick={() => navigate(`/lesson/${lesson.pathId}/${lesson.moduleId}`)}
            className="px-5 py-2.5 rounded-xl border border-border/60 text-sm font-medium hover:border-primary/40 transition-colors"
          >
            {isAr ? "← الدروس" : "← Lessons"}
          </button>
          <button
            onClick={() => navigate("/paths")}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-bold"
          >
            {isAr ? "المسارات" : "All Paths"}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => stepIndex > 0 ? setStepIndex((s) => s - 1) : navigate(`/lesson/${lesson.pathId}/${lesson.moduleId}`)}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← {isAr ? "رجوع" : "Back"}
        </button>
        <span className="text-xs text-muted-foreground">
          {stepIndex + 1} / {lesson.steps.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
          animate={{ width: `${((stepIndex + 1) / lesson.steps.length) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <h1 className="text-lg font-bold text-muted-foreground">
        {isAr ? lesson.titleAr : lesson.titleEn}
      </h1>

      {/* YouTube video */}
      {lesson.videoId && (
        <VideoPlayer
          videoId={lesson.videoId}
          titleEn={lesson.videoTitleEn}
          titleAr={lesson.videoTitleAr}
          isAr={isAr}
        />
      )}

      {/* Step content */}
      <AnimatePresence mode="wait">
        <div key={stepIndex}>
          {step.type === "text" && <TextStep step={step} isAr={isAr} />}
          {step.type === "code" && <CodeStep step={step} isAr={isAr} />}
          {step.type === "quiz" && (
            <QuizStep step={step} isAr={isAr} onCorrect={() => setQuizPassed(true)} />
          )}
        </div>
      </AnimatePresence>

      {/* Next button */}
      <motion.button
        whileHover={canAdvance ? { scale: 1.02 } : {}}
        whileTap={canAdvance ? { scale: 0.98 } : {}}
        onClick={canAdvance ? handleNext : undefined}
        className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
          canAdvance
            ? "bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20"
            : "bg-muted text-muted-foreground cursor-not-allowed"
        }`}
      >
        {isLast
          ? (isAr ? "إنهاء الدرس" : "Complete Lesson")
          : (isAr ? "التالي →" : "Next →")}
      </motion.button>

      {isQuizStep && !quizPassed && (
        <p className="text-xs text-center text-muted-foreground">
          {isAr ? "أجب على السؤال للمتابعة" : "Answer the question to continue"}
        </p>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────

const MODULE_META: Record<string, { en: string; ar: string }> = {
  a1: { en: "Python Fundamentals", ar: "أساسيات Python" },
  a2: { en: "Data Structures", ar: "هياكل البيانات" },
  a3: { en: "Pandas & DataFrames", ar: "Pandas وDataFrames" },
  a4: { en: "Data Visualization", ar: "التصوير البياني" },
  a5: { en: "Statistics Basics", ar: "أساسيات الإحصاء" },
  e1: { en: "SQL Fundamentals", ar: "أساسيات SQL" },
  e2: { en: "Database Design", ar: "تصميم قواعد البيانات" },
  e3: { en: "Data Pipelines", ar: "مسارات البيانات" },
  e4: { en: "Cloud Storage", ar: "التخزين السحابي" },
  e5: { en: "Streaming & Kafka", ar: "البث المباشر وKafka" },
};

export default function LessonPage() {
  const { pathId, moduleId, lessonId } = useParams<{
    pathId: string;
    moduleId: string;
    lessonId?: string;
  }>();
  const { i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const { getLessonsForModule: _, ...rest } = { getLessonsForModule };

  const moduleLessons = getLessonsForModule(moduleId ?? "");
  const meta = MODULE_META[moduleId ?? ""] ?? { en: "Module", ar: "وحدة" };

  // If a specific lessonId is given, show that lesson
  if (lessonId) {
    const lesson = moduleLessons.find((l) => l.id === lessonId);
    if (!lesson) {
      return (
        <div className="min-h-screen pt-20 pb-16 px-4 flex items-center justify-center">
          <p className="text-muted-foreground">Lesson not found.</p>
        </div>
      );
    }
    return (
      <div className="min-h-screen pt-20 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <LessonViewer lesson={lesson} isAr={isAr} />
        </div>
      </div>
    );
  }

  // Otherwise, show list of lessons for the module
  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <ModuleLessons
          moduleId={moduleId ?? ""}
          pathId={pathId ?? ""}
          moduleTitleEn={meta.en}
          moduleTitleAr={meta.ar}
          isAr={isAr}
        />
      </div>
    </div>
  );
}

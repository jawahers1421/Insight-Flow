import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const quickQuestions = {
  en: [
    "What is a DataFrame?",
    "Explain list comprehensions",
    "How do I clean missing data?",
    "What is the difference between SQL and NoSQL?",
    "Give me a pandas example",
  ],
  ar: [
    "ما هو DataFrame؟",
    "اشرح list comprehensions",
    "كيف أنظف البيانات المفقودة؟",
    "ما الفرق بين SQL وNoSQL؟",
    "أعطني مثالاً على pandas",
  ],
};

export default function Assistant() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: t("assistant.greeting") },
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");

    const newMessages: Message[] = [...messages, { role: "user", content: msg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/datapath/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, language: i18n.language }),
      });
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.reply || "..." }]);
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: isAr
            ? "عذراً، حدث خطأ في الاتصال. حاول مجدداً."
            : "Sorry, there was a connection error. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-6 px-4 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 mb-3">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm font-semibold text-primary">{t("assistant.title")}</span>
          </div>
          <p className="text-muted-foreground text-sm">{t("assistant.subtitle")}</p>
        </motion.div>

        {/* Quick questions */}
        <div className="flex flex-wrap gap-2 mb-4 justify-center">
          {(isAr ? quickQuestions.ar : quickQuestions.en).map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="text-xs px-3 py-1.5 rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 min-h-80 max-h-[50vh] pr-1 mb-4">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-white flex-shrink-0 me-2 mt-1">
                  AI
                </div>
              )}
              <div
                className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-card border border-border/60 text-foreground rounded-bl-sm"
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-white flex-shrink-0 me-2 mt-1">
                AI
              </div>
              <div className="bg-card border border-border/60 px-4 py-3 rounded-2xl rounded-bl-sm">
                <span className="inline-flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </span>
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex gap-3">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder={t("assistant.placeholder")}
            className="flex-1 bg-card border border-border/60 focus:border-primary/50 rounded-xl px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground"
            disabled={loading}
          />
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm disabled:opacity-40 transition-opacity hover:opacity-90"
          >
            {loading ? t("assistant.thinking") : t("assistant.send")}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

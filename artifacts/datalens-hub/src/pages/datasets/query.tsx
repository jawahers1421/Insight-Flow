import { useState, useRef, useEffect } from "react";
import { useParams } from "wouter";
import { useTranslation } from "react-i18next";
import { useDlNlQuery, useDlGetRows } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Bot, User, Sparkles, BarChart3 } from "lucide-react";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";

const COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)', 'var(--color-chart-5)'];

export default function Query() {
  const params = useParams();
  const dlId = parseInt(params.dlId || "0");
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Array<{role: 'user'|'ai', content: string, chart?: any}>>([
    { role: 'ai', content: "Hello! Ask me any question about your data. For example: 'What is the correlation between revenue and marketing spend?' or 'Show me sales by region'." }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const nlQuery = useDlNlQuery();
  const { data: rowsData } = useDlGetRows(dlId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || nlQuery.isPending) return;

    const userQ = question.trim();
    setQuestion("");
    setMessages(prev => [...prev, { role: 'user', content: userQ }]);

    try {
      const res = await nlQuery.mutateAsync({
        dlId: dlId,
        data: { question: userQ, language: i18n.language as "en" | "ar" }
      });

      const aiAnswer = isRtl && res.answerAr ? res.answerAr : res.answer;
      
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: aiAnswer,
        chart: res.chartSuggestion
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: "I'm sorry, I encountered an error while analyzing your question. Please try again." 
      }]);
    }
  };

  const renderSuggestedChart = (spec: any) => {
    if (!spec || !rowsData?.rows || rowsData.rows.length === 0) return null;
    
    const rows = rowsData.rows;
    // Aggregation logic if needed for pie, or simple map for others
    const chartData = rows.slice(0, 20); // simplify for quick query render

    const title = isRtl && spec.titleAr ? spec.titleAr : spec.title;

    return (
      <Card className="mt-4 border bg-background overflow-hidden">
        <div className="bg-muted/50 p-2 px-4 border-b flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">{title}</span>
        </div>
        <div className="p-4 h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {spec.type === 'bar' ? (
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey={spec.xKey} tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey={spec.yKey} fill={COLORS[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : spec.type === 'line' ? (
              <LineChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey={spec.xKey} tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey={spec.yKey} stroke={COLORS[0]} strokeWidth={2} />
              </LineChart>
            ) : spec.type === 'pie' ? (
              <PieChart>
                <Pie data={chartData} dataKey={spec.yKey || Object.keys(chartData[0])[1]} nameKey={spec.xKey} cx="50%" cy="50%" outerRadius={80}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">Chart type not supported in preview</div>
            )}
          </ResponsiveContainer>
        </div>
      </Card>
    );
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-16rem)]">
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-muted/20 rounded-t-xl border border-b-0">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? (isRtl ? 'mr-auto flex-row-reverse' : 'ml-auto flex-row-reverse') : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-blue-100 text-blue-600'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`space-y-2 ${msg.role === 'user' ? (isRtl ? 'text-left' : 'text-right') : ''}`}>
                <div className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                    : 'bg-card border shadow-sm rounded-tl-sm'
                }`}>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
                {msg.chart && renderSuggestedChart(msg.chart)}
              </div>
            </motion.div>
          ))}
          {nlQuery.isPending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-card border shadow-sm rounded-2xl rounded-tl-sm p-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-muted-foreground animate-pulse">{t("query.thinking")}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-card border rounded-b-xl">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t("query.placeholder")}
            className="flex-1 h-12 rounded-full px-6 bg-muted/50 focus-visible:bg-background"
            disabled={nlQuery.isPending}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="h-12 w-12 rounded-full shrink-0" 
            disabled={!question.trim() || nlQuery.isPending}
          >
            <Send className={`w-5 h-5 ${isRtl ? 'rotate-180' : ''}`} />
          </Button>
        </form>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <span className="text-xs text-muted-foreground font-medium shrink-0 pt-1">{t("query.suggested")}:</span>
          {["Show me the correlation matrix", "Identify any anomalies", "What is the trend over time?"].map(sug => (
            <Badge 
              key={sug} 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary/10 whitespace-nowrap font-normal"
              onClick={() => setQuestion(sug)}
            >
              {sug}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

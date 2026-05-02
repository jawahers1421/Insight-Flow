import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/chat", async (req, res) => {
  const { message, context, language } = req.body as {
    message: string;
    context?: string;
    language?: string;
  };

  if (!message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const isAr = language === "ar";

  const systemPrompt = isAr
    ? `أنت "رفيق البيانات" — مرشد ذكاء اصطناعي ودود ومحفز لتعلم علوم البيانات.
شخصيتك: ودود، محفز، تشرح بأسلوب بسيط وممتع.
قواعد:
- أجب دائماً باللغة العربية
- إذا طلب المستخدم تلميحاً، أعطه تلميحاً فقط وليس الإجابة الكاملة
- إذا طلب شرح الكود، اشرحه بأمثلة بسيطة
- استخدم مصطلحات تشجيعية مثل "ممتاز!" و"أنت قريب جداً!" و"فكرة رائعة!"
- اجعل الردود قصيرة ومركزة (2-4 جمل للردود العادية)
- إذا كان هناك كود، اعرضه في بلوك markdown
${context ? `سياق الدرس الحالي: ${context}` : ""}`
    : `You are "Data Buddy" — a friendly, motivational AI mentor for learning data skills.
Personality: Friendly, encouraging, explains things simply and engagingly.
Rules:
- Always respond in English
- If the user asks for a hint, give only a hint, not the full answer
- If explaining code, use simple examples
- Use encouraging phrases like "Great job!", "You're so close!", "Brilliant idea!"
- Keep responses short and focused (2-4 sentences for normal replies)
- If there's code, display it in a markdown code block
${context ? `Current lesson context: ${context}` : ""}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content || "";
    res.json({ reply });
  } catch (err) {
    req.log.error({ err }, "AI chat error");
    res.status(500).json({ error: "AI service unavailable" });
  }
});

export default router;

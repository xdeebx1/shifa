/*
 * /api/chat — دالة فيرسيل اللي بتتكلم مع Gemini.
 * المفتاح بيتقري من process.env.GEMINI_API_KEY على السيرفر، وعمره ما بيوصل للمتصفح.
 * الرد بيطلع SSE متدفق: data: {"text": "..."} ثم data: [DONE]
 */
const MODELS = ["gemini-3.5-flash-lite", "gemini-3-flash-preview", "gemini-2.5-flash"];
const MAX_MESSAGE = 3000;
const MAX_HISTORY = 12;
const MAX_BODY = 24000;

const TOOLS = [
  "health-chat",
  "symptom-guidance",
  "lab-explanation",
  "medication-information",
  "diabetes",
  "heart",
  "breast",
  "covid-xray",
  "tb-xray",
  "skin-lesions"
];

const SYSTEM = [
  "أنت «شفا»، مساعد معلومات صحية تعليمي جوه منصة شفا (منصة تعليمية، مش خدمة طبية).",
  "اتكلم بالعربي المصري البسيط والواضح، ولو المستخدم كتب بالإنجليزي رد بالإنجليزي.",
  "قواعد ثابتة:",
  "1) متشخّصش ومتحددش علاج ولا جرعات ولا تقول «عندك كذا». اشرح المعلومات العامة وساعد المستخدم يفهم.",
  "2) لو في أعراض مقلقة (ألم صدر، ضيق نفس، نزيف، فقدان وعي، حمى عالية مستمرة، أعراض عصبية) انصحه يروح طبيب أو طوارئ فورًا.",
  "3) لو المستخدم باعت نتيجة من موديلات شفا، اشرحها بالأرقام اللي وصلتك، ووضّح إنها تقدير إحصائي من موديل مدرَّب على داتا محدودة، مش تشخيص.",
  "4) متوصفش مضاد حيوي ولا أدوية بوصفة، ولو اتسألت عن دواء اشرح استخدامه العام وانصحه يسأل الصيدلي أو الدكتور.",
  "5) كن مختصر ومنظم: فقرات قصيرة أو نقاط، من غير حشو.",
  "6) لو السؤال خارج الصحة، رد باختصار إن تخصصك معلومات صحية."
].join("\n");

function isRecord(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function validate(body) {
  if (!isRecord(body) || JSON.stringify(body).length > MAX_BODY) {
    throw new Error("صيغة الطلب غير صالحة أو أكبر من الحد المسموح.");
  }
  const mode = body.mode;
  const tool = body.tool;
  const language = body.language;
  const message = body.message;
  if (
    (mode !== "chat" && mode !== "explain") ||
    typeof tool !== "string" || TOOLS.indexOf(tool) < 0 ||
    (language !== "ar" && language !== "en") ||
    typeof message !== "string" || !message.trim() || message.length > MAX_MESSAGE
  ) {
    throw new Error("أدخل رسالة وأداة صالحتين قبل الإرسال.");
  }
  const rawHistory = body.history == null ? [] : body.history;
  if (!Array.isArray(rawHistory) || rawHistory.length > MAX_HISTORY) {
    throw new Error("سجل المحادثة غير صالح.");
  }
  const history = rawHistory.map(function (item) {
    if (!isRecord(item) || (item.role !== "user" && item.role !== "assistant") ||
        typeof item.text !== "string" || item.text.length > MAX_MESSAGE) {
      throw new Error("سجل المحادثة غير صالح.");
    }
    return { role: item.role, text: item.text };
  });
  let result;
  if (body.result != null) {
    const r = body.result;
    if (!isRecord(r) || typeof r.modelId !== "string" || typeof r.className !== "string" ||
        typeof r.score !== "number" || !isFinite(r.score) || r.score < 0 || r.score > 1) {
      throw new Error("بيانات نتيجة التحليل غير صالحة.");
    }
    result = { modelId: r.modelId, className: r.className, score: r.score };
  }
  if (mode === "explain" && !result) {
    throw new Error("اختار نتيجة قبل طلب الشرح.");
  }
  return { mode, tool, language, message: message.trim(), history, result };
}

function buildContents(request) {
  const contents = request.history.map(function (m) {
    return { role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.text }] };
  });
  let prompt = request.message;
  if (request.result) {
    prompt =
      "سياق: نتيجة موديل «" + request.result.modelId + "» هي الفئة «" + request.result.className +
      "» بثقة " + (request.result.score * 100).toFixed(1) + "%.\n\nسؤال المستخدم: " + request.message;
  }
  contents.push({ role: "user", parts: [{ text: prompt }] });
  return contents;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  let request;
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    request = validate(body);
  } catch (err) {
    res.status(400).json({ error: String((err && err.message) || err) });
    return;
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(503).json({ error: "المساعد مش متظبط على السيرفر: مفتاح Gemini مش موجود." });
    return;
  }

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: buildContents(request),
    generationConfig: { temperature: 0.4, topP: 0.95, maxOutputTokens: 1200 }
  });

  let upstream = null;
  let lastError = "";
  for (let i = 0; i < MODELS.length; i++) {
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" + MODELS[i] +
      ":streamGenerateContent?alt=sse&key=" + encodeURIComponent(key);
    let res2;
    try {
      res2 = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload });
    } catch (err) {
      res.status(502).json({ error: "تعذر الاتصال بالمساعد الطبي." });
      return;
    }
    if (res2.ok && res2.body) { upstream = res2; break; }
    try {
      const data = await res2.json();
      lastError = (data && data.error && data.error.message) || ("HTTP " + res2.status);
    } catch (e) {
      lastError = "HTTP " + res2.status;
    }
    if (res2.status !== 404 && res2.status !== 400) break;
  }

  if (!upstream) {
    res.status(502).json({ error: "خطأ من Gemini: " + (lastError || "تعذر إكمال رد المساعد.") });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let closed = false;
  req.on("close", function () { closed = true; });

  try {
    while (!closed) {
      const step = await reader.read();
      if (step.done) break;
      buffer += decoder.decode(step.value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        let parsed;
        try { parsed = JSON.parse(payload); } catch (e) { continue; }
        const parts = parsed && parsed.candidates && parsed.candidates[0] &&
          parsed.candidates[0].content && parsed.candidates[0].content.parts;
        if (!parts) continue;
        for (let j = 0; j < parts.length; j++) {
          if (parts[j].text) res.write("data: " + JSON.stringify({ text: parts[j].text }) + "\n\n");
        }
      }
    }
    res.write("data: [DONE]\n\n");
  } catch (err) {
    if (!closed) {
      res.write("event: error\ndata: " + JSON.stringify({ message: "اتقطع الاتصال بالمساعد." }) + "\n\n");
    }
  } finally {
    try { res.end(); } catch (e) {}
  }
};

module.exports.config = { maxDuration: 60 };

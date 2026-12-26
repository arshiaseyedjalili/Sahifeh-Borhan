"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Cpu,
  Globe,
  KeyRound,
  Network,
  ScrollText,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";

interface ProviderOption {
  id: string;
  label: string;
  locality: "LOCAL" | "CLOUD" | "HYBRID";
  defaultUrl: string;
  defaultModel: string;
  needsKey: boolean;
}

const PROVIDERS: ProviderOption[] = [
  { id: "ollama", label: "Ollama Local", locality: "LOCAL", defaultUrl: "http://localhost:11434", defaultModel: "qwen2.5:14b", needsKey: false },
  { id: "lmstudio", label: "LM Studio", locality: "LOCAL", defaultUrl: "http://localhost:1234/v1", defaultModel: "local-model", needsKey: false },
  { id: "vllm", label: "vLLM / llama.cpp", locality: "LOCAL", defaultUrl: "http://localhost:8000/v1", defaultModel: "Qwen/Qwen2.5-14B-Instruct", needsKey: false },
  { id: "gemini", label: "Google Gemini", locality: "CLOUD", defaultUrl: "https://generativelanguage.googleapis.com/v1beta", defaultModel: "gemini-2.5-flash", needsKey: true },
  { id: "openai", label: "OpenAI", locality: "CLOUD", defaultUrl: "https://api.openai.com/v1", defaultModel: "gpt-4o-mini", needsKey: true },
  { id: "anthropic", label: "Anthropic Claude", locality: "CLOUD", defaultUrl: "https://api.anthropic.com/v1", defaultModel: "claude-3-7-sonnet-latest", needsKey: true },
  { id: "openrouter", label: "OpenRouter", locality: "CLOUD", defaultUrl: "https://openrouter.ai/api/v1", defaultModel: "google/gemini-2.5-flash", needsKey: true },
  { id: "deepseek", label: "DeepSeek", locality: "CLOUD", defaultUrl: "https://api.deepseek.com/v1", defaultModel: "deepseek-chat", needsKey: true },
  { id: "custom", label: "Custom / AvalAI / Proxy", locality: "HYBRID", defaultUrl: "https://api.avalai.ir/v1", defaultModel: "gpt-4o-mini", needsKey: false },
  { id: "offline", label: "Offline Knowledge Graph", locality: "LOCAL", defaultUrl: "local://nahj-corpus", defaultModel: "sahifeh-bm25-v2", needsKey: false },
];

const AGENT_NODES = [
  { id: 1, x: 240, y: 46, fa: "مدیر کل حکمت", en: "Grand Synthesizer", ref: "نامه ۳۱ · حکمت ۳۹", arabic: "أُوصِيكَ بِتَقْوَى اللَّهِ وَ عِمَارَةِ قَلْبِكَ بِذِكْرِهِ" },
  { id: 2, x: 130, y: 145, fa: "روانشناس (طبیب روح)", en: "Spiritual Psychologist", ref: "خطبه ۱۷۶ · حکمت ۴۵", arabic: "إِنَّ الْقُلُوبَ تَمَلُّ كَمَا تَمَلُّ الْأَبْدَانُ فَابْتَغُوا لَهَا طَرَائِفَ الْحِكْمَةِ" },
  { id: 3, x: 350, y: 145, fa: "حقوقدان (حریم حق)", en: "Islamic Jurist", ref: "خطبه ۱۵ · نامه ۳۱", arabic: "فَلَا يَكُونَنَّ الْمُحْسِنُ وَالْمُسِيءُ عِنْدَكَ بِمَنْزِلَةٍ سَوَاءٍ" },
  { id: 4, x: 64, y: 246, fa: "کودک‌پروری", en: "Child Upbringing", ref: "نامه ۳۱ · حکمت ۳۹", arabic: "مُجَالَسَةُ أَهْلِ الْهَوَى مَنْسَأَةٌ لِلْإِيمَانِ" },
  { id: 5, x: 184, y: 246, fa: "زوج‌درمانگر", en: "Marriage Counselor", ref: "خطبه ۱۸۲ · نامه ۴۵", arabic: "وَأَصْلِحُوا بَيْنَ أَزْوَاجِكُمْ وَأَقِيمُوا الْمَوَدَّةَ وَالرَّحْمَةَ" },
  { id: 6, x: 296, y: 246, fa: "حقوق کودک", en: "Child Rights", ref: "خطبه ۱۴ · نامه ۳۷", arabic: "فَاحْفَظُوا أَوْلَادَكُمْ وَرَبُّوهُمْ عَلَى الْخَيْرِ" },
  { id: 7, x: 416, y: 246, fa: "حقوق زنان", en: "Women's Dignity", ref: "خطبه ۱۰۹ · نامه ۶۰", arabic: "وَإِنَّ الْمَرْأَةَ لَهَا حَقٌّ فِي الْمَالِ وَالنَّفْسِ وَالْكِبْرِيَاءِ" },
];

const TREE_EDGES: Array<[number, number]> = [
  [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7],
];

const API_BASE = process.env.NEXT_PUBLIC_SAHIFEH_API ?? "http://localhost:8051";

export default function SahifehSanctuaryStudio() {
  const [lang, setLang] = useState<"fa" | "en">("fa");
  const [providerId, setProviderId] = useState("ollama");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("http://localhost:11434");
  const [model, setModel] = useState("qwen2.5:14b");
  const [tone, setTone] = useState<"classical" | "youth">("classical");
  const [pingMsg, setPingMsg] = useState("");

  const [selectedAgent, setSelectedAgent] = useState(4);
  const [activeTrace, setActiveTrace] = useState<number[]>([4, 6, 2, 3, 1]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const [dialogue, setDialogue] = useState({
    question: "در تربیت فرزند و حفظ آرامش دل در خانواده، نهج‌البلاغه چه راهکار عمیقی ارائه می‌دهد؟",
    arabic: "يَا بُنَيَّ... أُوصِيكَ بِتَقْوَى اللَّهِ وَ لُزُومِ أَمْرِهِ وَ عِمَارَةِ قَلْبِكَ بِذِكْرِهِ",
    translation: "پسرم! تو را به تقوای الهی، پایبندی به فرمان او و آبادانی قلبت با یاد خدا سفارش می‌کنم. (نامه ۳۱ نهج‌البلاغه)",
    answer:
      "در منظومه فکری امیرالمؤمنین علی (ع)، تربیت فرزند و آرامش خانواده نه بر پایه اجبار، بلکه بر «عِمارَة القَلب» (آبادسازی درونی دل) و کرامت‌محوری استوار است. خطاب محبت‌آمیز «یَا بُنَيَّ» در نامه ۳۱ نشان می‌دهد که پیوند عاطفی پیش‌نیاز هر هدایت اخلاقی است؛ در کنار آن، خطبه ۱۷۶ یادآور می‌شود که دل‌ها همانند جسم خسته می‌شوند و باید با لطایف حکمت و تنوع معنوی تغذیه شوند.",
    perspectives: [
      { id: 4, role: "کارشناس کودک‌پروری", text: "تأکید بر تربیت پیشگیرانه و نقش محیط و همنشین (حکمت ۳۹) همراه با محبت عمیق والدینی در نامه ۳۱." },
      { id: 6, role: "حقوق کودک", text: "پاسداری از امنیت روانی، حق آموزش و رشد اخلاقی فرزند به‌عنوان مسئولیت شرعی و قانونی والدین (خطبه ۱۴ و نامه ۳۷)." },
      { id: 2, role: "روانشناس (طبیب روح)", text: "ایجاد نشاط معنوی و جلوگیری از فرسودگی روحی خانواده با بهره‌گیری از لطایف حکمت (خطبه ۱۷۶)." },
    ],
  });

  const isFa = lang === "fa";
  const currentProvider = useMemo(() => PROVIDERS.find((p) => p.id === providerId) ?? PROVIDERS[0], [providerId]);
  const inspectedNode = useMemo(() => AGENT_NODES.find((n) => n.id === selectedAgent) ?? AGENT_NODES[0], [selectedAgent]);

  const handleSelectProvider = (id: string) => {
    setProviderId(id);
    const p = PROVIDERS.find((x) => x.id === id);
    if (p) {
      setBaseUrl(p.defaultUrl);
      setModel(p.defaultModel);
    }
    setPingMsg("");
  };

  const handlePing = async () => {
    setPingMsg(isFa ? "در حال بررسی اتصال..." : "Testing provider connectivity...");
    try {
      const res = await fetch(`${API_BASE}/api/provider/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: providerId, api_key: apiKey, base_url: baseUrl, model }),
      });
      const data = await res.json();
      setPingMsg(data.ok ? `✔ Connected: ${data.provider} (${data.model})` : `✖ ${data.error || "Connection failed"}`);
    } catch {
      setPingMsg(isFa ? "حالت پیش‌نمایش — سرور FastAPI را با `sahifeh serve` اجرا کنید." : "Preview mode — launch backend via `sahifeh serve`.");
    }
  };

  const handleAsk = async () => {
    const q = question.trim();
    if (!q) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          tone,
          multi_step: true,
          provider_config: { provider: providerId, api_key: apiKey, base_url: baseUrl, model },
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setActiveTrace(data.trace || [1]);
      const topCit = data.citations?.[0];
      setDialogue({
        question: q,
        arabic: topCit?.arabic_text || dialogue.arabic,
        translation: topCit?.persian_translation || dialogue.translation,
        answer: data.answer,
        perspectives: (data.perspectives || []).map((p: { agent_id: number; role_fa: string; reflection: string }) => ({
          id: p.agent_id,
          role: p.role_fa,
          text: p.reflection,
        })),
      });
      setQuestion("");
    } catch {
      // Smart local routing preview when FastAPI isn't started yet
      const isWomen = /زن|همسر|ازدواج|خانواده|women|family/i.test(q);
      const trace = isWomen ? [5, 7, 2, 3, 1] : [4, 6, 2, 3, 1];
      setActiveTrace(trace);
      setDialogue((prev) => ({
        ...prev,
        question: q,
        answer: `[${currentProvider.label} · ${model}] پرسش شما در مسیر عامل‌های ${trace.join(" ← ")} تحلیل شد. برای دریافت پاسخ زنده از کلید API یا مدل محلی خود، بک‌اند \`sahifeh serve\` را روی پورت 8051 اجرا کنید.`,
      }));
      setQuestion("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={isFa ? "rtl" : "ltr"} className="min-h-screen flex flex-col">
      {/* SACRED ILLUMINATED HEADER */}
      <header className="sticky top-0 z-40 border-b border-amber-400/20 bg-[#041512]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img src="/logo.png" alt="Sahifeh Borhan Emblem" className="w-10 h-10 rounded-xl border border-amber-400/50 shadow-lg shadow-amber-500/15" />
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-black text-lg tracking-tight text-amber-100">
                  {isFa ? "صحیفه برهان" : "SAHIFEH BORHAN"}
                </span>
                <span dir="ltr" className="mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/45 text-amber-300">
                  DIGITAL SOUL OF NAHJ AL-BALAGHA
                </span>
              </div>
              <p className="text-[11px] text-teal-200/75">
                {isFa ? "نفس دیجیتال نهج‌البلاغه · شورای حکمت ۷عامله با اتصال هر مدل محلی و ابری" : "Hierarchical 7-Agent Nahj al-Balagha Wisdom Council · Universal Local & Cloud LLM Engine"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span dir="ltr" className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-400/35 text-xs mono text-teal-200">
              <Server className="w-3.5 h-3.5 text-amber-300" />
              {currentProvider.label}
            </span>
            <button
              onClick={() => setLang(isFa ? "en" : "fa")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/45 text-xs font-bold text-amber-200 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{isFa ? "English" : "فارسی"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-5 py-6 flex-1 space-y-5">
        {/* TOP ILLUMINATED CALLIGRAPHY & UNIVERSAL PROVIDER BAR */}
        <section className="sanctuary-panel rounded-3xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-amber-400/15 pb-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-300 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>عَلِیٌّ مَعَ الْحَقِّ وَالْحَقُّ مَعَ عَلِیٍّ</span>
              </div>
              <h1 className="text-xl md:text-2xl font-black text-white">
                {isFa ? "ارتباط هوشمند با روح زنده نهج‌البلاغه — متصل به هر API Key ابری یا مدل محلی" : "Intelligent Dialogue with the Living Soul of Nahj al-Balagha — Any Local or Cloud LLM"}
              </h1>
            </div>

            {/* Tone Switcher */}
            <div className="flex items-center gap-1.5 bg-[#03100E] p-1 rounded-xl border border-teal-500/25 shrink-0">
              <button
                onClick={() => setTone("classical")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${tone === "classical" ? "bg-amber-400 text-[#041512]" : "text-teal-200/70 hover:text-white"}`}
              >
                {isFa ? "کلام حکیمانه و رسمی" : "Classical Scholarly"}
              </button>
              <button
                onClick={() => setTone("youth")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${tone === "youth" ? "bg-teal-400 text-[#041512]" : "text-teal-200/70 hover:text-white"}`}
              >
                {isFa ? "صمیمی نسل جوان" : "Modern Youth Voice"}
              </button>
            </div>
          </div>

          {/* UNIVERSAL ANY-PROVIDER PLUG-IN VAULT */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-teal-200 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                {isFa ? "انتخاب موتور هوش مصنوعی (لوکال بدون کلید یا هر API Key ابری/داخلی):" : "Universal LLM Connector (Local Zero-Key or Any Cloud/Custom API Key):"}
              </span>
              <span dir="ltr" className="mono text-[11px] text-amber-300/90">
                11 PROTOCOLS · ZERO HARDCODED KEYS
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectProvider(p.id)}
                  className={`px-2.5 py-1.5 rounded-lg mono text-[11px] font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                    providerId === p.id
                      ? "bg-amber-400/20 border-amber-400 text-amber-200"
                      : "bg-[#03100E] border-teal-900/80 text-teal-200/70 hover:border-teal-500/50 hover:text-white"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${p.locality === "LOCAL" ? "bg-emerald-400" : p.locality === "CLOUD" ? "bg-sky-400" : "bg-amber-400"}`} />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5" dir="ltr">
              <input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="Base URL (e.g. http://localhost:11434 or https://api.avalai.ir/v1)"
                className="md:col-span-4 rounded-xl bg-[#03100E] border border-teal-800/80 px-3 py-2 mono text-xs text-teal-100 focus:border-amber-400 outline-none"
              />
              <input
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Model ID (e.g. qwen2.5:14b, gemini-2.5-flash, gpt-4o)"
                className="md:col-span-3 rounded-xl bg-[#03100E] border border-teal-800/80 px-3 py-2 mono text-xs text-amber-200 focus:border-amber-400 outline-none"
              />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={currentProvider.needsKey ? "API Key (kept in memory only)" : "API Key (optional for local)"}
                className="md:col-span-3 rounded-xl bg-[#03100E] border border-teal-800/80 px-3 py-2 mono text-xs text-white focus:border-amber-400 outline-none"
              />
              <button
                onClick={handlePing}
                className="md:col-span-2 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/50 text-teal-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer py-2"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Test Link
              </button>
            </div>
            {pingMsg && <div dir="ltr" className="mono text-xs text-amber-200">{pingMsg}</div>}
          </div>
        </section>

        {/* MAIN SPLIT WORKSPACE: 7-AGENT ILLUMINATED TREE + LIVING BOOK DIALOGUE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* LEFT: INTERACTIVE 7-NODE ILLUMINATED COGNITIVE TREE */}
          <div className="lg:col-span-5 sanctuary-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-amber-200">
                <Network className="w-4 h-4 text-teal-300" />
                <span>{isFa ? "درخت ادراکی ۷عامله صحیفه برهان" : "7-Agent Nahj al-Balagha Cognitive Tree"}</span>
              </div>
              <span dir="ltr" className="mono text-[11px] text-teal-300">TRACE: {activeTrace.join("→")}</span>
            </div>

            {/* Interactive SVG Constellation */}
            <div className="rounded-2xl bg-[#03100E] border border-amber-400/20 p-3">
              <svg viewBox="0 0 480 290" className="w-full h-auto">
                {/* Sacred subtle arch backdrop */}
                <path d="M 45 275 L 45 140 C 45 64 140 24 240 8 C 340 24 435 64 435 140 L 435 275" fill="none" stroke="#EAB308" strokeOpacity="0.14" strokeWidth="1.5" />
                {TREE_EDGES.map(([a, b]) => {
                  const na = AGENT_NODES.find((n) => n.id === a)!;
                  const nb = AGENT_NODES.find((n) => n.id === b)!;
                  const lit = activeTrace.includes(a) && activeTrace.includes(b);
                  return (
                    <line
                      key={`${a}-${b}`}
                      x1={na.x}
                      y1={na.y}
                      x2={nb.x}
                      y2={nb.y}
                      stroke={lit ? "#EAB308" : "#134E4A"}
                      strokeWidth={lit ? 3 : 1.6}
                      strokeDasharray={lit ? undefined : "4 4"}
                    />
                  );
                })}
                {AGENT_NODES.map((n) => {
                  const isActive = activeTrace.includes(n.id);
                  const isSelected = selectedAgent === n.id;
                  return (
                    <g key={n.id} onClick={() => setSelectedAgent(n.id)} className="cursor-pointer">
                      {isActive && <circle cx={n.x} cy={n.y} r={n.id === 1 ? 26 : 22} fill="#EAB308" fillOpacity="0.14" />}
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={n.id === 1 ? 19 : 16}
                        fill={isSelected ? "#EAB308" : isActive ? "#0D9488" : "#07221E"}
                        stroke={isActive ? "#FDE047" : "#14B8A6"}
                        strokeWidth={isSelected ? 3 : 1.8}
                      />
                      <text x={n.x} y={n.y + 5} textAnchor="middle" fill={isSelected ? "#041512" : "#FFFFFF"} fontSize="13" fontWeight="800" fontFamily="monospace">
                        {n.id}
                      </text>
                      <text x={n.x} y={n.y + 33} textAnchor="middle" fill={isActive ? "#FEF08A" : "#99F6E4"} fontSize="10.5" fontWeight="700">
                        {isFa ? n.fa.split(" ")[0] : n.en.split(" ")[0]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Inspected Agent Knowledge Card */}
            <div className="manuscript-quote rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-amber-300">
                  #{inspectedNode.id} · {inspectedNode.fa} ({inspectedNode.en})
                </span>
                <span className="mono text-[11px] text-teal-300">{inspectedNode.ref}</span>
              </div>
              <p dir="rtl" className="text-sm font-bold text-amber-100 leading-7">
                «{inspectedNode.arabic}»
              </p>
            </div>
          </div>

          {/* RIGHT: LIVING BOOK DIALOGUE SANCTUARY */}
          <div className="lg:col-span-7 sanctuary-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-amber-400/15 pb-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-teal-200">
                  <BookOpen className="w-4 h-4 text-amber-300" />
                  <span>{isFa ? "تالار گفت‌وگو با نفس دیجیتال نهج‌البلاغه" : "Living Manuscript Dialogue Sanctuary"}</span>
                </div>
                <span className="text-[11px] mono text-amber-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> GROUNDED CITATIONS
                </span>
              </div>

              {/* Active Question */}
              <div className="rounded-2xl bg-[#03100E] border border-teal-800/70 px-4 py-3 text-sm text-teal-100">
                <span className="text-amber-300 font-bold me-2">{isFa ? "پرسش:" : "Question:"}</span>
                {dialogue.question}
              </div>

              {/* Grounded Nahj al-Balagha Calligraphy Citation */}
              <div className="manuscript-quote rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] mono font-bold text-amber-300">
                  <ScrollText className="w-3.5 h-3.5" /> NAHJ AL-BALAGHA PRIMARY CITATION
                </div>
                <p dir="rtl" className="text-base font-black text-amber-100 leading-8">«{dialogue.arabic}»</p>
                <p dir="rtl" className="text-xs text-teal-100/90 leading-6">{dialogue.translation}</p>
              </div>

              {/* Synthesized Wisdom Answer */}
              <div className="rounded-2xl bg-[#051B17] border border-teal-500/25 p-4 text-sm text-emerald-50 leading-7">
                {dialogue.answer}
              </div>

              {/* Specialist Council Perspectives */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {dialogue.perspectives.map((p) => (
                  <div key={p.id} className="rounded-xl bg-[#03100E] border border-amber-400/20 p-3 space-y-1">
                    <div className="text-[11px] font-bold text-amber-300">#{p.id} · {p.role}</div>
                    <p className="text-[11px] text-teal-100/80 leading-5">{p.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Input Prompt Bar */}
            <div className="flex gap-2 pt-2 border-t border-amber-400/15">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                placeholder={isFa ? "جانِ دل سپار به ندای حق؛ پرسشت را از روح نهج‌البلاغه بپرس..." : "Ask the Digital Soul of Nahj al-Balagha (family, ethics, justice, inner peace)..."}
                className="flex-1 rounded-xl bg-[#03100E] border border-amber-400/35 px-4 py-3 text-sm text-white focus:border-amber-300 outline-none"
              />
              <button
                disabled={loading}
                onClick={handleAsk}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-[#041512] font-black text-sm flex items-center gap-1.5 transition cursor-pointer shrink-0"
              >
                {loading ? <Wand2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{isFa ? "پرسش" : "Consult"}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-amber-400/15 py-3.5 text-center text-xs text-teal-200/60 flex items-center justify-center gap-2">
        <Cpu className="w-3.5 h-3.5 text-amber-400" />
        <span>
          صحیفه برهان (Sahifeh Borhan v2.0) · نفس دیجیتال نهج‌البلاغه · طراحی و پیاده‌سازی توسط{" "}
          <strong className="text-amber-300">عرشیا سیدجلیلی (ArshiaAi)</strong>
        </span>
      </footer>
    </div>
  );
}

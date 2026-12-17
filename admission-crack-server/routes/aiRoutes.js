import express from "express";
import Question from "../models/Question.js";
import { generateAIResponse } from "../utils/aiFallback.js";
import { MENTOR_SYSTEM_PROMPT } from "../config/mentorPrompt.js";

const router = express.Router();

// বানান ভুল ধরার ছোট ও ফাস্ট Fuzzy Matcher (কোনো প্যাকেজ লাগবে না)
function isFuzzyMatch(input, keywords, maxDistance = 2) {
  const words = input.toLowerCase().split(/\s+/);
  const levenshtein = (a, b) => {
    const dp = Array.from({ length: a.length + 1 }, () =>
      Array(b.length + 1).fill(0)
    );
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] =
          a[i - 1] === b[j - 1]
            ? dp[i - 1][j - 1]
            : 1 +
              Math.min(dp[i - 1][j - 1], dp[i][j - 1], dp[i - 1][j]);
      }
    }
    return dp[a.length][b.length];
  };

  return keywords.some((kw) => {
    if (input.toLowerCase().includes(kw)) return true;
    return words.some(
      (w) =>
        w.length >= 3 &&
        levenshtein(w, kw) <= (kw.length <= 4 ? 1 : maxDistance)
    );
  });
}

// ১. প্রশ্নের সহজ বাংলায় AI হ্যাক ও ব্যাখ্যা
router.post("/explain-hack", async (req, res) => {
  try {
    const { questionId, question, options, answer, existingHack } = req.body;

    if (questionId) {
      const dbQ = await Question.findOne({ questionId });
      if (dbQ && dbQ.aiDeepExplanation) {
        return res.json({ explanation: dbQ.aiDeepExplanation, cached: true });
      }
    }

    const systemPrompt = `তুমি বাংলাদেশের বিশ্ববিদ্যালয় ভর্তি পরীক্ষার (DU, GST) একজন স্মার্ট মেন্টর। একজন ব্যাকবেঞ্চার স্টুডেন্টকে আড্ডার ভাষায়, সহজ বাংলায় বুঝিয়ে দাও কীভাবে ৫ সেকেন্ডে অপশন এলিমিনেশন বা শর্টকাট ট্রিকস দিয়ে সঠিক উত্তর বের করা যায়। উত্তর সর্বোচ্চ ৪-৫ লাইনে দেবে।`;

    const userPrompt = `প্রশ্ন: ${question}\nঅপশনসমূহ: ${options.join(", ")}\nসঠিক উত্তর: ${answer}\nআগের শর্ট নোট: ${existingHack || "নেই"}\n\nএখন ৫-সেকেন্ডের শর্টকাট ট্রিক বলো।`;

    const explanation = await generateAIResponse(systemPrompt, userPrompt);

    if (questionId) {
      await Question.updateOne(
        { questionId },
        { $set: { aiDeepExplanation: explanation } }
      );
    }

    res.json({ explanation, cached: false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ২. AI ১৫-দিনের সারভাইভাল ক্র্যাশ রোডম্যাপ জেনারেটর
router.post("/survival-plan", async (req, res) => {
  try {
    const { unit, daysLeft, weakSubjects } = req.body;

    const systemPrompt = `তুমি একজন 80/20 Pareto Admission Strategist। শুধু বিগত ১০ বছরে সবচেয়ে বেশি আসা হাই-ইল্ড টপিকগুলো দিয়ে একটি ডেইলি মিশন প্ল্যান তৈরি করো। অবশ্যই নিচের JSON ফরম্যাটে উত্তর দেবে:
    {
      "motto": "এক লাইনের মোটিভেশনাল পাঞ্চলাইন",
      "dailyRoutine": [
        { "day": 1, "focusSubject": "সাবজেক্ট", "mustDoTopics": ["টপিক ১", "টপিক ২"], "targetMcq": 50, "hackTip": "দিনের স্পেশাল টিপস" }
      ]
    }`;

    const userPrompt = `ইউনিট: ${unit === "science" ? "বিজ্ঞান (DU A / GST KA)" : "মানবিক (DU B / GST KHA)"}\nহাতে সময় আছে: ${daysLeft} দিন\nসবচেয়ে দুর্বল বিষয়: ${weakSubjects.join(", ")}\n\nপ্রথম ৫ দিনের বিস্তারিত সারভাইভাল মিশন তৈরি করো।`;

    const rawJson = await generateAIResponse(systemPrompt, userPrompt, true);
    res.json(JSON.parse(rawJson));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ৩. Admin Automation: টপিক বা নোট দিলে AI অটোমেটিক MCQ + Hack বানিয়ে ডাটাবেসে সেভ করবে
router.post("/auto-generate-mcqs", async (req, res) => {
  try {
    const { unit, subject, topic, sourceText, count = 5 } = req.body;

    const systemPrompt = `তুমি একজন ভার্সিটি এডমিশন প্রশ্ন প্রণেতা। প্রদত্ত টপিক বা টেক্সট থেকে DU ও GST স্ট্যান্ডার্ডের ${count}টি সবচেয়ে গুরুত্বপূর্ণ MCQ তৈরি করো এবং প্রতিটির সাথে একটি ৫-সেকেন্ড শর্টকাট হ্যাক দাও। অবশ্যই নিচের JSON ফরম্যাটে উত্তর দেবে:
    {
      "questions": [
        {
          "question": "প্রশ্ন",
          "options": ["অপশন ১", "অপশন ২", "অপশন ৩", "অপশন ৪"],
          "answerIndex": 0,
          "hack": "৫-সেকেন্ড মনে রাখার শর্টকাট"
        }
      ]
    }`;

    const userPrompt = `সাবজেক্ট: ${subject}, টপিক: ${topic}\nরেফারেন্স তথ্য: ${sourceText || "বিগত বছরের কমন প্রশ্ন প্যাটার্ন"}`;

    const rawJson = await generateAIResponse(systemPrompt, userPrompt, true);
    const parsed = JSON.parse(rawJson);

    const formattedDocs = parsed.questions.map((q, idx) => ({
      questionId: `ai-${subject}-${Date.now()}-${idx}`,
      unit,
      subject,
      topic,
      question: q.question,
      options: q.options,
      answer: q.options[q.answerIndex],
      answerIndex: q.answerIndex,
      hack: q.hack,
      isSuperSuggestion: true,
    }));

    const saved = await Question.insertMany(formattedDocs);
    res.json({
      message: `${saved.length}টি নতুন AI প্রশ্ন ডাটাবেসে যোগ হয়েছে!`,
      data: saved,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ৪. 24/7 Student AI Mentor & Support Chatbot (Fuzzy Match + Instant Reply + Groq AI)
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "প্রশ্ন লিখুন!" });
    }

    const q = message.trim().toLowerCase();
    const isEnglish =
      /^[a-z0-9\s?!.,'"-]+$/i.test(q) &&
      /\b(who|what|where|how|why|are|you|made|created|creator|developer|owner|education|study|skill|contact|github|facebook|linkedin|hi|hello|hey)\b/i.test(
        q
      ) &&
      !/\b(ke|bana|baniy|toiri|kemon|acho|assalamu|salam|tumi|tomar|ami|ki|kothay|pora|korte)\b/i.test(
        q
      );

    // ১) কে বানিয়েছে? (যেকোনো বানান ভুল ধরবে!)
    const creatorKeywords = [
      "banaiche",
      "banacihe",
      "baniyeche",
      "banalo",
      "banaishe",
      "bnache",
      "banai",
      "toiri",
      "koreche",
      "created",
      "creator",
      "developer",
      "founder",
      "owner",
      "engineer",
      "made",
      "built",
      "নির্মাতা",
      "বানিয়েছে",
      "বানিয়েছে",
      "বানালো",
      "তৈরি",
      "মালিক",
      "ডেভেলপার",
      "ইঞ্জিনিয়ার",
    ];
    if (
      isFuzzyMatch(q, creatorKeywords, 2) &&
      (isFuzzyMatch(
        q,
        [
          "ke",
          "who",
          "tomake",
          "toke",
          "you",
          "ei",
          "this",
          "platform",
          "website",
          "app",
          "কে",
          "তোমাকে",
        ],
        1
      ) ||
        /creator|developer|owner|founder|নির্মাতা|মালিক/i.test(q))
    ) {
      return res.json({
        reply: isEnglish
          ? `**AdmissionCrack** and its AI Mentor were designed and engineered by **Engr. Md. Saidur Rahman Sohan** — a dedicated Software Engineer and Full-Stack Web Developer. Through modern technology, he is committed to making university admission preparation smarter and easier for students across Bangladesh.`
          : `আমাকে এবং **AdmissionCrack** প্ল্যাটফর্মটি অত্যন্ত দক্ষতার সাথে তৈরি করেছেন সম্মানিত সফটওয়্যার ইঞ্জিনিয়ার ও ফুল-স্ট্যাক ওয়েব ডেভেলপার **মোঃ সাইদুর রহমান সোহান (Md. Saidur Rahman Sohan)**।\n\nআধুনিক প্রযুক্তির মাধ্যমে বাংলাদেশের শিক্ষার্থীদের ভর্তি প্রস্তুতিকে আরও সহজ, স্মার্ট ও কার্যকরী করে তোলাই তাঁর লক্ষ্য।`,
      });
    }

    // ২) পড়াশোনা জানতে চাইলে
    if (
      isFuzzyMatch(
        q,
        [
          "pora",
          "porashona",
          "education",
          "university",
          "versity",
          "study",
          "degree",
          "bsc",
          "cse",
          "bubt",
          "পড়াশোনা",
          "পড়াশোনা",
          "বিশ্ববিদ্যালয়",
          "ডিগ্রি",
        ],
        2
      )
    ) {
      return res.json({
        reply: isEnglish
          ? `**Engr. Md. Saidur Rahman Sohan** completed his **B.Sc. in Computer Science and Engineering (CSE)** from **Bangladesh University of Business and Technology (BUBT)**.`
          : `সম্মানিত সফটওয়্যার ইঞ্জিনিয়ার **মোঃ সাইদুর রহমান সোহান** **Bangladesh University of Business and Technology (BUBT)** থেকে **B.Sc. in Computer Science and Engineering (CSE)** সম্পন্ন করেছেন।`,
      });
    }

    // ৩) দক্ষতা জানতে চাইলে
    if (
      isFuzzyMatch(
        q,
        ["skill", "skills", "doxota", "dokkhota", "expertise", "দক্ষতা"],
        2
      )
    ) {
      return res.json({
        reply: isEnglish
          ? `**Engr. Md. Saidur Rahman Sohan** specializes in **Full-Stack Web Development** (React, Next.js, Node.js, Express, MongoDB, Firebase), **Python & Django**, **AI Integration**, and **Networking**.`
          : `**মোঃ সাইদুর রহমান সোহান** **Full-Stack Web Development** (React, Next.js, Node.js, Express, MongoDB, Firebase), **Python & Django**, **AI Integration** এবং **Networking**-এ বিশেষভাবে দক্ষ।`,
      });
    }

    // ৪) যোগাযোগ / সোশ্যাল লিংক
    if (
      isFuzzyMatch(
        q,
        [
          "contact",
          "social",
          "facebook",
          "github",
          "linkedin",
          "jogajog",
          "যোগাযোগ",
          "লিংক",
          "ফেসবুক",
          "গিটহাব",
        ],
        2
      )
    ) {
      return res.json({
        reply: isEnglish
          ? `Connect with **Engr. Md. Saidur Rahman Sohan**:\n• **GitHub:** https://github.com/sr-sohan15\n• **Facebook & LinkedIn:** Coming soon!`
          : `**মোঃ সাইদুর রহমান সোহান**-এর সাথে যুক্ত থাকতে পারেন:\n• **GitHub:** https://github.com/sr-sohan15\n• **Facebook ও LinkedIn:** শীঘ্রই যুক্ত করা হবে!`,
      });
    }

    // ৫) ChatGPT / OpenAI / Gemini কি না জানতে চাইলে
    if (
      isFuzzyMatch(q, ["chatgpt", "openai", "gemini", "google", "groq"], 2)
    ) {
      return res.json({
        reply: isEnglish
          ? `No, I am **AdmissionCrack AI Mentor**, specially engineered for university admission students by **Engr. Md. Saidur Rahman Sohan**.`
          : `না, আমি **AdmissionCrack AI Mentor** — আমাকে বিশেষভাবে তোমাদের ভার্সিটি ভর্তি প্রস্তুতির জন্য তৈরি করেছেন সফটওয়্যার ইঞ্জিনিয়ার **মোঃ সাইদুর রহমান সোহান**।`,
      });
    }

    // ৬) সালাম দিলে উত্তর
    if (
      isFuzzyMatch(
        q,
        ["assalamu", "alaikum", "salam", "slam", "আসসালামু", "সালাম"],
        2
      )
    ) {
      return res.json({
        reply:
          "ওয়ালাইকুম সালাম! 😊 আজ কোন সাবজেক্ট বা ভর্তি প্রস্তুতির টপিক নিয়ে সাহায্য করতে পারি?",
      });
    }

    // ৭) সাধারণ হাই / হ্যালো
    if (/^(hi|hello|hey|hlo|হাই|হ্যালো)$/i.test(q)) {
      return res.json({
        reply: isEnglish
          ? "Hello! 👋 I'm AdmissionCrack AI Mentor. Which subject or admission topic can I help you with today?"
          : "হ্যালো! 👋 আমি AdmissionCrack AI Mentor। আজ কোন সাবজেক্ট বা টপিক নিয়ে সাহায্য লাগবে?",
      });
    }

    // বাকি সব প্রশ্ন Groq AI দিয়ে
    const reply = await generateAIResponse(
      MENTOR_SYSTEM_PROMPT,
      message.trim()
    );
    return res.json({ reply });
  } catch (err) {
    console.error("AI Chat Error:", err);
    return res.status(500).json({
      error: "AI এই মুহূর্তে ব্যস্ত আছে, একটু পর আবার চেষ্টা করো!",
    });
  }
});

export default router;
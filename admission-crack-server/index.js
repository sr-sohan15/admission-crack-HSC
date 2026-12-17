import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import Question from "./models/Question.js";
import aiRoutes from "./routes/aiRoutes.js";
import { generateAIResponse } from "./utils/aiFallback.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "15mb" }));

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/admission-crack")
  .then(() => console.log("✅ MongoDB Connected for AdmissionCrack"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// অ্যাডমিন ইমেইল ভেরিফিকেশন মিডলওয়্যার
const verifyAdmin = (req, res, next) => {
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const requestEmail = (req.headers["x-admin-email"] || "").trim().toLowerCase();

  if (adminEmail && requestEmail !== adminEmail) {
    return res.status(403).json({
      error: "Unauthorized! শুধুমাত্র নির্ধারিত অ্যাডমিন ইমেইল দিয়েই এই কাজ করা যাবে।",
    });
  }
  next();
};

app.use("/api/ai", aiRoutes);

// ১. ইউনিট, সাবজেক্ট, টপিক বা র‍্যান্ডম মক টেস্টের জন্য প্রশ্ন লোড (Case-Insensitive)
app.get("/api/questions", async (req, res) => {
  try {
    const { unit, subject, topic, limit } = req.query;
    const filter = {};
    if (unit) filter.unit = new RegExp(`^${unit}$`, "i");
    if (subject) filter.subject = new RegExp(`^${subject}$`, "i");
    if (topic) filter.topic = new RegExp(topic, "i");

    if (limit) {
      const randomQs = await Question.aggregate([
        { $match: filter },
        { $sample: { size: parseInt(limit) } },
      ]);
      return res.json(randomQs);
    }

    const questions = await Question.find(filter).sort({ createdAt: -1 });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ২. সাবজেক্ট ও ইউনিট অনুযায়ী মোট প্রশ্নের লাইভ হিসাব (Stats)
app.get("/api/questions/stats", async (req, res) => {
  try {
    const stats = await Question.aggregate([
      {
        $group: {
          _id: { unit: { $toLower: "$unit" }, subject: { $toLower: "$subject" } },
          count: { $sum: 1 },
          topics: { $addToSet: "$topic" },
        },
      },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ৩. এক ক্লিকে সব স্ট্যাটিক প্রশ্ন ডাটাবেসে মাইগ্রেট (Bulk Insert) করা (Admin Protected)
app.post("/api/questions/bulk", verifyAdmin, async (req, res) => {
  try {
    const { questions } = req.body;
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: "কোনো প্রশ্ন পাঠানো হয়নি!" });
    }
    const result = await Question.insertMany(questions, { ordered: false }).catch((err) => {
      return err.insertedDocs || [];
    });
    res.json({
      message: `${result.length}টি নতুন প্রশ্ন সফলভাবে ডাটাবেসে সেভ হয়েছে!`,
      count: result.length,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ৪. Admin Studio থেকে কোনো প্রশ্ন ডিলিট করা (Admin Protected)
app.delete("/api/questions/:id", verifyAdmin, async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: "প্রশ্নটি ডিলিট করা হয়েছে!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ৫. মক টেস্ট শেষে AI দুর্বলতা ও নেগেটিভ মার্ক বিশ্লেষণ
app.post("/api/ai/analyze-mock", async (req, res) => {
  try {
    const { subject, score, total, wrongQuestions } = req.body;

    const systemPrompt = `তুমি একজন ব্যাকবেঞ্চার-ফ্রেন্ডলি এডমিশন কোচ। স্টুডেন্টের ভুল করা প্রশ্নগুলো দেখে একদম বন্ধুর মতো আড্ডার ভাষায় (বাংলায়) বলো:
    ১) সে মূলত কোন টপিকে ভুল করছে,
    ২) অপশন এলিমিনেশন করে কীভাবে নেগেটিভ মার্ক (-0.25) বাঁচাবে, এবং
    ৩) ভুল করা প্রশ্নগুলোর মনে রাখার ১ লাইনের শর্টকাট হ্যাক। উত্তর ৩-৪টি বুলেট পয়েন্টে সংক্ষেপে দেবে।`;

    const wrongSummary = (wrongQuestions || [])
      .slice(0, 8)
      .map((q, i) => `${i + 1}. প্রশ্ন: ${q.question} | সঠিক উত্তর: ${q.originalCorrectText}`)
      .join("\n");

    const userPrompt = `সাবজেক্ট: ${subject}\nস্কোর: ${score}/${total}\nভুল করা প্রশ্নসমূহ:\n${wrongSummary || "কোনো ভুল নেই, সব সঠিক!"}`;

    const feedback = await generateAIResponse(systemPrompt, userPrompt);
    res.json({ feedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ৬. 24/7 Student AI Mentor & Support Chatbot
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: "প্রশ্ন লিখুন!" });
    }

    const systemPrompt = `তুমি 'AdmissionCrack AI Mentor' — বাংলাদেশের ঢাকা বিশ্ববিদ্যালয় (DU), গুচ্ছ (GST) ও অন্যান্য ভার্সিটি ভর্তি পরীক্ষার্থীদের পার্সোনাল মেন্টর ও সাপোর্ট অ্যাসিস্ট্যান্ট।
নিয়মাবলি:
১. পড়াশোনা (পদার্থ, রসায়ন, গণিত, জীববিজ্ঞান, বাংলা, ইংরেজি, সাধারণ জ্ঞান), ভর্তি তথ্য, রুটিন বা মানসিক চাপ—সব বিষয়ে সহজ, বন্ধুত্বপূর্ণ বাংলায় উত্তর দাও।
২. যেকোনো প্রশ্নের উত্তরে সম্ভব হলে "৫-সেকেন্ড শর্টকাট ট্রিক" বা মনে রাখার কৌশল দাও।
৩. উত্তর অহেতুক লম্বা না করে পয়েন্ট আকারে ও পরিষ্কারভাবে দাও।`;

    const conversationContext = history
      .slice(-6)
      .map((m) => `${m.role === "user" ? "Student" : "Mentor"}: ${m.text}`)
      .join("\n");

    const userPrompt = conversationContext
      ? `আগের কথোপকথন:\n${conversationContext}\n\nবর্তমান প্রশ্ন: ${message}`
      : message;

    const reply = await generateAIResponse(systemPrompt, userPrompt);
    res.json({ reply });
  } catch (err) {
    console.error("AI Chat Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
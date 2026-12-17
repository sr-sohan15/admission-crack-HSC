const express = require("express");
const router = express.Router();
const Question = require("../models/Question");

// ১. ইউনিট ও সাবজেক্ট অনুযায়ী সব প্রশ্ন লোড করা (Frontend-এর জন্য)
router.get("/", async (req, res) => {
  try {
    const { unit, subject, topic, isSuper } = req.query;
    const filter = {};

    if (unit) filter.unit = new RegExp(`^${unit}$`, "i");
    if (subject) filter.subject = new RegExp(`^${subject}$`, "i");
    if (topic) filter.topic = new RegExp(topic, "i");
    if (isSuper === "true") filter.isSuperSuggestion = true;

    const questions = await Question.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: questions.length, questions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ২. ড্যাশবোর্ড ও সাবজেক্ট কার্ডের জন্য লাইভ কাউন্ট (কয়টি প্রশ্ন ও টপিক আছে)
router.get("/stats", async (req, res) => {
  try {
    const stats = await Question.aggregate([
      {
        $group: {
          _id: { unit: "$unit", subject: "$subject" },
          totalQuestions: { $sum: 1 },
          topics: { $addToSet: "$topic" },
        },
      },
    ]);
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ৩. পুরনো স্ট্যাটিক প্রশ্ন এক ক্লিকে MongoDB-তে মাইগ্রেট (Bulk Seed) করা
router.post("/seed", async (req, res) => {
  try {
    const { questions } = req.body;
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ success: false, message: "কোনো প্রশ্ন পাওয়া যায়নি!" });
    }

    // ডুপ্লিকেট প্রশ্ন এড়াতে insertMany with ordered: false
    const inserted = await Question.insertMany(questions, { ordered: false }).catch((err) => {
      return err.insertedDocs || [];
    });

    res.json({
      success: true,
      message: `${inserted.length} টি নতুন প্রশ্ন ডাটাবেসে সেভ হয়েছে!`,
      insertedCount: inserted.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ৪. Admin Studio থেকে কোনো প্রশ্ন ডিলিট করা
router.delete("/:id", async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "প্রশ্নটি ডিলিট করা হয়েছে।" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
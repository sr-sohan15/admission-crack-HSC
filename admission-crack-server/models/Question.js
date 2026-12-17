import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    questionId: { type: String, unique: true, required: true },
    unit: { type: String, enum: ["science", "arts"], required: true },
    subject: { type: String, required: true, index: true },
    topic: { type: String, required: true, index: true },
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    answer: { type: String, required: true },
    answerIndex: { type: Number, required: true },
    hack: { type: String, default: "" },
    aiDeepExplanation: { type: String, default: "" },
    appearances: [{ type: String }],
    paperVerified: { type: Boolean, default: false },
    isSuperSuggestion: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);
import Groq from "groq-sdk";
import dotenv from "dotenv";
dotenv.config();

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

export async function generateAIResponse(systemPrompt, userPrompt, jsonMode = false) {
  if (!groq) {
    throw new Error(".env ফাইলে GROQ_API_KEY সেট করা নেই!");
  }

  // আপনার অ্যাকাউন্টে চালু থাকা মডেলগুলো (কম টোকেন খরচের অর্ডারে সাজানো)
 const groqModels = [
  "qwen/qwen3.8-27b",      // বাংলা ও শর্টকাটের জন্য অনেক পরিষ্কার
  "openai/gpt-oss-120b",   // সবচেয়ে স্মার্ট ফলব্যাক
  "openai/gpt-oss-20b",
];
  const errors = [];

  for (const modelName of groqModels) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        model: modelName,
        temperature: 0.4,
        max_tokens: 450, // ফ্রি টিয়ারের দৈনিক টোকেন বাঁচাতে
        ...(jsonMode && { response_format: { type: "json_object" } }),
      });

      const content = completion.choices[0]?.message?.content;
      if (content) return content;
    } catch (err) {
      const msg = `Groq (${modelName}): ${err.message}`;
      errors.push(msg);
      console.warn(msg);
    }
  }

  throw new Error(errors.join(" | "));
}
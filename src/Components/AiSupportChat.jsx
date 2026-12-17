import React, { useState, useRef, useEffect } from "react";
import { FiMessageSquare, FiX, FiSend, FiZap, FiTrash2 } from "react-icons/fi";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const QUICK_PROMPTS = [
  "DU ও GST নেগেটিভ মার্ক কমানোর ট্রিক কী?",
  "শেষ সময়ে রিভিশন রুটিন কেমন হওয়া উচিত?",
  "English Preposition মনে রাখার শর্টকাট দাও",
];

const AiSupportChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "আসসালামু আলাইকুম! আমি AdmissionCrack AI মেন্টর ⚡ পড়াশোনার যেকোনো কঠিন টপিক, শর্টকাট ট্রিক বা ভর্তি সংক্রান্ত প্রশ্ন আমাকে করতে পারো!",
    },
  ]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const sendMessage = async (customText) => {
    const textToSend = (customText ?? input).trim();
    if (!textToSend || loading) return;

    const updatedMessages = [...messages, { role: "user", text: textToSend }];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: updatedMessages.slice(-6),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "সমস্যা হয়েছে");

      setMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "দুঃখিত, সার্ভারের সাথে সংযোগ পেতে সমস্যা হচ্ছে। একটু পর আবার চেষ্টা করো!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      {/* Floating Chat Button (মোবাইলে BottomNav-এর উপরে থাকবে) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-emerald-500/25 transition-transform hover:scale-105 cursor-pointer"
          title="AI মেন্টর"
        >
          <FiZap className="text-base animate-pulse" />
          <span>AI মেন্টর</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 md:bottom-6 right-3 left-3 sm:left-auto sm:right-6 sm:w-96 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden max-h-[75vh]">
          {/* Header */}
          <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black">
                ⚡
              </span>
              <div>
                <h3 className="text-xs sm:text-sm font-black leading-tight">
                  AdmissionCrack AI Mentor
                </h3>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  24/7 Study & Admission Mentor
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() =>
                  setMessages([
                    {
                      role: "ai",
                      text: "চ্যাট রিসেট করা হয়েছে! নতুন কী জানতে চাও?",
                    },
                  ])
                }
                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition cursor-pointer"
                title="চ্যাট ক্লিয়ার করো"
              >
                <FiTrash2 size={15} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition cursor-pointer"
                title="বন্ধ করো"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950/60">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl whitespace-pre-line leading-relaxed break-words ${
                    msg.role === "user"
                      ? "bg-emerald-500 text-slate-950 font-semibold rounded-br-sm"
                      : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-emerald-500 font-semibold animate-pulse">
                  AI উত্তর লিখছে...
                </div>
              </div>
            )}

            {/* Quick Suggestion Chips (শুরুতে দেখাবে) */}
            {messages.length === 1 && !loading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[10px] font-bold text-slate-400">দ্রুত প্রশ্ন করো:</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(q)}
                      className="text-[11px] text-left px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="পড়াশোনা বা যেকোনো প্রশ্ন লিখুন..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 transition cursor-pointer shrink-0"
            >
              <FiSend size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AiSupportChat;
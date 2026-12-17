import React, { useState, useEffect } from "react";
import { FiX, FiZap, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const AiHackModal = ({
  isOpen,
  onClose,
  questionData,
  loading: externalLoading,
  title,
  content,
}) => {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState("");

  useEffect(() => {
    if (!isOpen || !questionData) return;

    setAiLoading(true);
    setAiExplanation("");

    const correctText =
      questionData.originalCorrectText ||
      questionData.options?.[questionData.correctAnswer] ||
      "";

    fetch(`${API_BASE}/ai/explain-question`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: questionData.question,
        options: questionData.options,
        correctAnswer: correctText,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setAiExplanation(
          data.explanation ||
            data.hack ||
            questionData.hack ||
            "AI ব্যাখ্যা পাওয়া যায়নি।"
        );
      })
      .catch(() => {
        setAiExplanation(
          questionData.hack ||
            questionData.explanation ||
            "ব্যাকএন্ড সার্ভারের সাথে সংযোগ পাওয়া যায়নি।"
        );
      })
      .finally(() => setAiLoading(false));
  }, [isOpen, questionData]);

  if (!isOpen) return null;

  const isLoading = externalLoading || aiLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl max-w-lg w-full p-6 shadow-2xl text-slate-100 relative space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-emerald-400 font-black text-base sm:text-lg">
            <FiZap className="text-yellow-400 animate-pulse" />
            <span>{title || "AI ৫-সেকেন্ড ব্যাকবেঞ্চার হ্যাক"}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-red-500/20 hover:text-red-400 transition cursor-pointer"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Question Preview (যখন MockExam থেকে questionData পাঠানো হবে) */}
        {questionData && (
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs sm:text-sm space-y-1.5">
            <p className="font-bold text-white">{questionData.question}</p>
            <p className="text-emerald-400 font-semibold flex items-center gap-1.5">
              <FiCheckCircle /> সঠিক উত্তর:{" "}
              {questionData.originalCorrectText ||
                questionData.options?.[questionData.correctAnswer]}
            </p>
          </div>
        )}

        {/* Body */}
        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
            <span className="loading loading-spinner loading-lg text-emerald-500"></span>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              AI প্রশ্নটি বিশ্লেষণ করে ৫-সেকেন্ড শর্টকাট হ্যাক বানাচ্ছে...
            </p>
          </div>
        ) : questionData ? (
          <div className="max-h-[55vh] overflow-y-auto p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {aiExplanation}
          </div>
        ) : (
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1 text-sm leading-relaxed">
            {typeof content === "string" ? (
              <div className="whitespace-pre-line bg-slate-800/70 p-4 rounded-xl border border-slate-700 text-slate-200">
                {content}
              </div>
            ) : (
              <>
                {content?.weakness && (
                  <div className="bg-red-500/10 border border-red-500/30 p-3.5 rounded-xl">
                    <h4 className="font-semibold text-red-400 flex items-center gap-1.5 mb-1">
                      <FiAlertTriangle /> প্রধান দুর্বলতা (Weak Zone)
                    </h4>
                    <p className="text-slate-200">{content.weakness}</p>
                  </div>
                )}

                {content?.hack && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-3.5 rounded-xl">
                    <h4 className="font-semibold text-emerald-400 flex items-center gap-1.5 mb-1">
                      <FiZap className="text-yellow-400" /> ৫-সেকেন্ড শর্টকাট হ্যাক
                    </h4>
                    <p className="text-slate-200">{content.hack}</p>
                  </div>
                )}

                {content?.negativeMarkTip && (
                  <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl">
                    <h4 className="font-semibold text-amber-400 flex items-center gap-1.5 mb-1">
                      <FiCheckCircle /> নেগেটিভ মার্ক (-0.25) বাঁচানোর কৌশল
                    </h4>
                    <p className="text-slate-200">{content.negativeMarkTip}</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm transition cursor-pointer"
          >
            বুঝেছি, ধন্যবাদ!
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiHackModal;
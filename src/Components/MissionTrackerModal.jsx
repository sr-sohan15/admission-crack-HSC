import React, { useState, useEffect } from 'react';
import { FiTarget, FiX, FiCheck, FiZap, FiCpu, FiRefreshCw } from 'react-icons/fi';
import { scienceData } from "../Data/Science/scienceData";
import { toast } from 'react-toastify';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const MissionTrackerModal = ({ unit = "science" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [completedDays, setCompletedDays] = useState([]);
  const [customPlan, setCustomPlan] = useState(null);
  const [showAiForm, setShowAiForm] = useState(false);
  
  // AI Form States
  const [daysLeft, setDaysLeft] = useState(15);
  const [weakSubjects, setWeakSubjects] = useState(["Physics", "Higher Math"]);
  const [aiMotto, setAiMotto] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  const storageKey = `chancehack-${unit}-plan`;
  const customPlanKey = `chancehack-${unit}-custom-ai-plan`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setCompletedDays(JSON.parse(saved));

    const savedCustom = localStorage.getItem(customPlanKey);
    if (savedCustom) {
      const parsed = JSON.parse(savedCustom);
      setCustomPlan(parsed.dailyRoutine);
      setAiMotto(parsed.motto || "");
    }
  }, [storageKey, customPlanKey]);

  const toggleDay = (idx) => {
    let updated;
    if (completedDays.includes(idx)) {
      updated = completedDays.filter(d => d !== idx);
    } else {
      updated = [...completedDays, idx];
    }
    setCompletedDays(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const toggleWeakSubject = (subj) => {
    setWeakSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const generateAiSurvivalPlan = async () => {
    if (weakSubjects.length === 0) {
      toast.warning("অন্তত একটি দুর্বল সাবজেক্ট সিলেক্ট করো!");
      return;
    }
    setLoadingAi(true);
    try {
      const res = await fetch(`${API_BASE}/ai/survival-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unit, daysLeft, weakSubjects }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI প্ল্যান তৈরি করা যায়নি");

      setCustomPlan(data.dailyRoutine);
      setAiMotto(data.motto);
      setCompletedDays([]);
      localStorage.setItem(storageKey, JSON.stringify([]));
      localStorage.setItem(customPlanKey, JSON.stringify(data));
      setShowAiForm(false);
      toast.success("🔥 তোমার পার্সোনাল AI ক্র্যাশ রুটিন রেডি!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingAi(false);
    }
  };

  const resetToDefaultPlan = () => {
    localStorage.removeItem(customPlanKey);
    localStorage.removeItem(storageKey);
    setCustomPlan(null);
    setAiMotto("");
    setCompletedDays([]);
    toast.info("ডিফল্ট মাস্টার প্ল্যানে ফিরে যাওয়া হয়েছে");
  };

  // যদি কাস্টম AI প্ল্যান থাকে তবে সেটা দেখাবে, নাহলে ডিফল্ট scienceData.studyPlan দেখাবে
  const activePlanList = customPlan
    ? customPlan.map((item) => ({
        day: item.day,
        task: `[${item.focusSubject}] ${item.mustDoTopics?.join(", ")} — টার্গেট: ${item.targetMcq} MCQ`,
        hackTip: item.hackTip,
      }))
    : scienceData?.studyPlan || [];

  const progress = activePlanList.length > 0 
    ? Math.round((completedDays.length / activePlanList.length) * 100) 
    : 0;

  const subjectOptions = unit === "science" 
    ? ["Physics", "Chemistry", "Higher Math", "Biology"]
    : ["বাংলা", "English", "সাধারণ জ্ঞান (GK)"];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-white px-6 py-3.5 rounded-2xl font-bold shadow-lg shadow-emerald-950/20 transition-all group cursor-pointer"
      >
        <FiTarget className="text-emerald-400 text-xl group-hover:rotate-45 transition-transform" />
        <span>সায়েন্স ডেইলি মিশন ট্র্যাকার ওপেন করো</span>
        <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full ml-2 border border-emerald-500/30">
          {progress}% সম্পন্ন
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-3xl p-6 sm:p-8 relative shadow-2xl my-8 max-h-[90vh] flex flex-col">
            
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800 p-2.5 rounded-full transition-all cursor-pointer"
            >
              <FiX className="text-lg" />
            </button>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pr-10">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <FiTarget className="text-emerald-400" /> 
                  {customPlan ? "🤖 AI কাস্টম সারভাইভাল মিশন" : "সায়েন্স ডেইলি মিশন ট্র্যাকার"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {aiMotto || "প্রতিদিনের টাস্ক কমপ্লিট করে টিক দিয়ে প্রোগ্রেস বাড়াও"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAiForm(!showAiForm)}
                  className="text-xs font-black bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <FiZap /> {showAiForm ? "রুটিনে ফেরো" : "AI কাস্টম রুটিন বানাও"}
                </button>
                <span className="text-emerald-400 font-bold text-xs sm:text-sm bg-emerald-950/60 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
                  {progress}%
                </span>
              </div>
            </div>

            {/* AI Custom Survival Form */}
            {showAiForm && (
              <div className="mb-5 p-4 sm:p-5 bg-slate-950 border border-amber-500/30 rounded-2xl space-y-4 shrink-0">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-black text-amber-300 flex items-center gap-1.5">
                    <FiCpu /> তোমার হাতে কয় দিন বাকি? AI দিয়ে রুটিন বানাও
                  </h4>
                  {customPlan && (
                    <button
                      onClick={resetToDefaultPlan}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <FiRefreshCw /> ডিফল্ট রুটিন
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 font-bold block mb-1.5">
                      পরীক্ষার বাকি সময়:
                    </label>
                    <div className="flex gap-2">
                      {[7, 15, 30].map((d) => (
                        <button
                          key={d}
                          onClick={() => setDaysLeft(d)}
                          className={`flex-1 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                            daysLeft === d
                              ? "bg-emerald-500 text-slate-950 border-emerald-400"
                              : "bg-slate-900 text-slate-300 border-slate-800"
                          }`}
                        >
                          {d} দিন
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-bold block mb-1.5">
                      যেসব বিষয়ে বেশি দুর্বল:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {subjectOptions.map((subj) => (
                        <button
                          key={subj}
                          onClick={() => toggleWeakSubject(subj)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            weakSubjects.includes(subj)
                              ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
                              : "bg-slate-900 text-slate-400 border-slate-800"
                          }`}
                        >
                          {subj}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  disabled={loadingAi}
                  onClick={generateAiSurvivalPlan}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs sm:text-sm transition-all cursor-pointer"
                >
                  {loadingAi ? "⏳ AI তোমার জন্য 80/20 প্ল্যান সাজাচ্ছে..." : "⚡ আমার পার্সোনাল ক্র্যাশ প্ল্যান জেনারেট করো"}
                </button>
              </div>
            )}

            <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800 mb-5 shrink-0">
              <div className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
            </div>

            <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-1">
              {activePlanList.map((item, idx) => {
                const isDone = completedDays.includes(idx);
                return (
                  <div
                    key={idx}
                    onClick={() => toggleDay(idx)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-center select-none ${
                      isDone 
                        ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200' 
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        Day {item.day}
                      </span>
                      <p className="text-xs font-semibold text-slate-200">{item.task}</p>
                      {item.hackTip && (
                        <p className="text-[11px] text-amber-300/90">💡 হ্যাক টিপস: {item.hackTip}</p>
                      )}
                    </div>
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all shrink-0 ml-2 ${
                      isDone ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-700 bg-slate-900'
                    }`}>
                      {isDone && <FiCheck className="text-sm font-black" />}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default MissionTrackerModal;
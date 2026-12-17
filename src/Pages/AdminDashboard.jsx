import React, { useState, useEffect } from "react";
import {
  FiCpu,
  FiDatabase,
  FiZap,
  FiCheckCircle,
  FiUploadCloud,
  FiTrash2,
  FiRefreshCw,
  FiShield,
  FiLogOut,
  FiAlertOctagon,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { toast } from "react-toastify";
import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { auth } from "../firebase/firebase.config";
import { admissionData } from "../Data/admissionData";
import { artsSubjects } from "../Data/Arts/artsBanks";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ALLOWED_ADMIN_EMAIL = "sr.sohan7815@gmail.com";

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [unit, setUnit] = useState("science");
  const [subject, setSubject] = useState("physics");
  const [topic, setTopic] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [generatedList, setGeneratedList] = useState([]);

  const [rawJson, setRawJson] = useState("");
  const [uploadingJson, setUploadingJson] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [dbQuestions, setDbQuestions] = useState([]);

  const subjectMap = {
    science: ["physics", "chemistry", "higherMath", "biology"],
    arts: ["bangla", "english", "gk"],
  };

  // ইউজার লগইন স্টেট চেক করা
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  const isAuthorizedAdmin =
    user?.email?.toLowerCase() === ALLOWED_ADMIN_EMAIL.toLowerCase();

  const fetchLiveQuestions = async () => {
    try {
      const res = await fetch(`${API_BASE}/questions`);
      const data = await res.json();
      if (Array.isArray(data)) setDbQuestions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      fetchLiveQuestions();
    }
  }, [isAuthorizedAdmin]);

  // Google দিয়ে লগইন
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const loggedEmail = result.user.email?.toLowerCase();

      if (loggedEmail === ALLOWED_ADMIN_EMAIL.toLowerCase()) {
        toast.success(`স্বাগতম অ্যাডমিন (${result.user.displayName || loggedEmail})!`);
      } else {
        toast.error("দুঃখিত! এই ইমেইলের অ্যাডমিন অ্যাক্সেস নেই।");
      }
    } catch (err) {
      toast.error("Google লগইন ব্যর্থ হয়েছে: " + err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    toast.info("অ্যাডমিন প্যানেল থেকে লগআউট হয়েছ");
  };

  // ১. সেশন চেকিং লোডার
  if (authChecking) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <span className="loading loading-spinner loading-lg text-emerald-500"></span>
        <p className="text-xs text-slate-400">অ্যাডমিন সেশন যাচাই করা হচ্ছে...</p>
      </div>
    );
  }

  // ২. লগইন করা না থাকলে Google Sign-In স্ক্রিন দেখাবে
  if (!user) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto text-2xl">
            <FiShield />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-black">Admin Verification Required</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              এই কন্ট্রোল প্যানেলটি শুধুমাত্র নির্ধারিত অ্যাডমিন Gmail অ্যাকাউন্টের জন্য সংরক্ষিত। পিসি বা ফোনে লগইন থাকা তোমার অ্যাডমিন ইমেইল দিয়ে প্রবেশ করো।
            </p>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-bold text-sm flex items-center justify-center gap-3 shadow-md transition cursor-pointer"
          >
            <FcGoogle className="text-xl" />
            <span>Continue with Google</span>
          </button>
        </div>
      </div>
    );
  }

  // ৩. অন্য কোনো ইমেইল দিয়ে লগইন করলে Access Denied দেখাবে
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-red-500/40 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto text-2xl">
            <FiAlertOctagon />
          </div>
          <h2 className="text-xl font-black text-red-500">Access Denied!</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            তুমি <strong className="text-slate-800 dark:text-slate-200">{user.email}</strong> দিয়ে লগইন করেছ, কিন্তু এই ইমেইলের অ্যাডমিন পারমিশন নেই।
          </p>
          <button
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <FiLogOut /> অন্য অ্যাকাউন্ট দিয়ে চেষ্টা করো
          </button>
        </div>
      </div>
    );
  }

  // ব্যাকএন্ডে ইমেইল ভেরিফাই করার জন্য সুরক্ষিত হেডার
  const adminHeaders = {
    "Content-Type": "application/json",
    "x-admin-email": user.email,
  };

  // ৪. শুধুমাত্র sr.sohan7815@gmail.com হলে মূল অ্যাডমিন প্যানেল দেখাবে
  const handleGenerateWithAI = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast.warning("টপিকের নাম লেখো!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/ai/auto-generate-mcqs`, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({ unit, subject, topic, sourceText, count: Number(count) }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI প্রশ্ন জেনারেট করতে পারেনি");

      setGeneratedList(data.data || []);
      toast.success(data.message || "AI প্রশ্ন জেনারেট ও সেভ হয়েছে!");
      setSourceText("");
      fetchLiveQuestions();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOneClickSyncAll = async () => {
    setSyncingAll(true);
    try {
      const formatted = [];

      Object.entries(admissionData).forEach(([uKey, uVal]) => {
        uVal.subjects?.forEach((sub) => {
          const normalizedSub = sub.id === "math" ? "higherMath" : sub.id;
          sub.questions?.forEach((q, idx) => {
            const ansIdx = q.correctAnswer ?? q.answerIndex ?? 0;
            formatted.push({
              questionId: q.id || `static-${uKey}-${normalizedSub}-${idx}`,
              unit: uKey,
              subject: normalizedSub,
              topic: q.type || "Important",
              question: q.question,
              options: q.options,
              answer: q.options?.[ansIdx] || "",
              answerIndex: ansIdx,
              hack: q.hack || "",
              eliminationTip: q.eliminationTip || "",
              explanation: q.explanation || "",
            });
          });
        });
      });

      artsSubjects?.forEach((sub) => {
        sub.questions?.forEach((q, idx) => {
          const ansIdx = q.answerIndex ?? q.correctAnswer ?? 0;
          formatted.push({
            questionId: q.id || `static-arts-${sub.id}-${idx}`,
            unit: "arts",
            subject: sub.id,
            topic: q.topic || "General",
            question: q.question,
            options: q.options,
            answer: q.options?.[ansIdx] || "",
            answerIndex: ansIdx,
            hack: q.hack || "",
            eliminationTip: q.eliminationTip || "",
            explanation: q.explanation || "",
          });
        });
      });

      const res = await fetch(`${API_BASE}/questions/bulk`, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({ questions: formatted }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "সিঙ্ক ব্যর্থ হয়েছে");
      toast.success(data.message || `${formatted.length}টি প্রশ্ন MongoDB-তে সিঙ্ক হয়েছে!`);
      fetchLiveQuestions();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSyncingAll(false);
    }
  };

  const handleBulkJsonUpload = async () => {
    if (!rawJson.trim()) return;
    setUploadingJson(true);
    try {
      const parsed = JSON.parse(rawJson);
      const formatted = parsed.map((q, idx) => ({
        questionId: q.id || `bulk-${subject}-${Date.now()}-${idx}`,
        unit: q.unit || unit,
        subject: q.subject || subject,
        topic: q.topic || "General",
        question: q.question,
        options: q.options,
        answer: q.answer || q.options[q.answerIndex ?? q.correctAnswer],
        answerIndex: q.answerIndex ?? q.correctAnswer ?? 0,
        hack: q.hack || "",
      }));

      const res = await fetch(`${API_BASE}/questions/bulk`, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({ questions: formatted }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "আপলোড ব্যর্থ হয়েছে");
      toast.success(data.message);
      setRawJson("");
      fetchLiveQuestions();
    } catch (err) {
      toast.error("সঠিক JSON ফরম্যাট দাও: " + err.message);
    } finally {
      setUploadingJson(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/questions/${id}`, {
        method: "DELETE",
        headers: adminHeaders,
      });
      if (!res.ok) throw new Error("Unauthorized");
      setDbQuestions((prev) => prev.filter((item) => item._id !== id));
      toast.info("প্রশ্নটি ডাটাবেস থেকে ডিলিট হয়েছে");
    } catch (err) {
      toast.error("ডিলিট ব্যর্থ হয়েছে");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4 text-slate-900 dark:text-slate-100">
      {/* Verified Admin Header */}
      <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <FiShield /> Verified Admin: {user.email}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            AdmissionCrack Admin & AI Studio
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            কোনো কোড এডিট ছাড়াই AI দিয়ে ৫-সেকেন্ড হ্যাকসহ প্রশ্ন তৈরি ও ডাটাবেসে পাবলিশ করো।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncingAll}
            onClick={handleOneClickSyncAll}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 cursor-pointer transition shadow-lg shadow-indigo-500/20"
          >
            <FiRefreshCw className={syncingAll ? "animate-spin" : ""} />
            {syncingAll ? "সিঙ্ক হচ্ছে..." : "সব পুরনো প্রশ্ন DB-তে সিঙ্ক করো"}
          </button>

          <div className="bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2.5 rounded-2xl text-emerald-300 text-xs font-bold flex items-center gap-1.5">
            <FiDatabase /> {dbQuestions.length} Live
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            title="লগআউট"
          >
            <FiLogOut /> Exit
          </button>
        </div>
      </div>

      {/* Section 1: AI Auto MCQ & 5-Second Hack Generator */}
      <form
        onSubmit={handleGenerateWithAI}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm"
      >
        <h2 className="text-lg font-black flex items-center gap-2 text-emerald-500">
          <FiCpu /> AI অটো প্রশ্ন ও ৫-সেকেন্ড হ্যাক জেনারেটর
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1.5">ইউনিট</label>
            <select
              value={unit}
              onChange={(e) => {
                const newUnit = e.target.value;
                setUnit(newUnit);
                setSubject(subjectMap[newUnit][0]);
              }}
              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-sm font-bold"
            >
              <option value="science">Science (DU A / GST KA)</option>
              <option value="arts">Arts (DU B / GST KHA)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1.5">সাবজেক্ট</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-sm font-bold uppercase"
            >
              {subjectMap[unit].map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1.5">প্রশ্নের সংখ্যা</label>
            <input
              type="number"
              min="1"
              max="20"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-sm font-bold"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400 block mb-1.5">
            অধ্যায় বা টপিকের নাম
          </label>
          <input
            type="text"
            placeholder="টপিকের নাম লিখুন..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-sm"
            required
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400 block mb-1.5">
            রেফারেন্স নোট বা বিগত বছরের প্রশ্ন (ঐচ্ছিক)
          </label>
          <textarea
            rows="3"
            placeholder="যেকোনো প্যারাগ্রাফ বা প্রশ্ন এখানে পেস্ট করতে পারো..."
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-sm"
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full sm:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black rounded-2xl text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
        >
          <FiZap />
          {loading ? "AI প্রশ্ন ও হ্যাক তৈরি করছে..." : "AI দিয়ে প্রশ্ন জেনারেট ও সেভ করো"}
        </button>

        {generatedList.length > 0 && (
          <div className="pt-4 space-y-2 border-t border-slate-800">
            <p className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <FiCheckCircle /> সদ্য ডাটাবেসে যুক্ত হওয়া প্রশ্নসমূহ:
            </p>
            {generatedList.map((q, idx) => (
              <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                <p className="font-bold text-white">{idx + 1}. {q.question}</p>
                <p className="text-emerald-400">উত্তর: {q.answer}</p>
                <p className="text-amber-300">⚡ হ্যাক: {q.hack}</p>
              </div>
            ))}
          </div>
        )}
      </form>

      {/* Section 2: Live MongoDB Questions Manager */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h2 className="text-lg font-black flex items-center gap-2 text-emerald-500">
          <FiDatabase /> MongoDB-তে সেভ থাকা লাইভ প্রশ্নসমূহ ({dbQuestions.length}টি)
        </h2>
        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {dbQuestions.length === 0 ? (
            <p className="text-xs text-slate-500">ডাটাবেসে এখনো কোনো প্রশ্ন নেই।</p>
          ) : (
            dbQuestions.map((q, idx) => (
              <div
                key={q._id || idx}
                className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex justify-between items-start gap-3"
              >
                <div className="space-y-1 text-xs">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-bold uppercase text-[10px]">
                    {q.unit} • {q.subject} • {q.topic}
                  </span>
                  <p className="font-bold text-sm">{q.question}</p>
                  {q.hack && <p className="text-emerald-500">⚡ {q.hack}</p>}
                </div>
                <button
                  onClick={() => handleDeleteQuestion(q._id)}
                  className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0"
                  title="ডিলিট করো"
                >
                  <FiTrash2 />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Section 3: Bulk JSON Uploader */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h2 className="text-lg font-black flex items-center gap-2 text-amber-400">
          <FiUploadCloud /> পুরনো ডাটা বা JSON এক ক্লিকে আপলোড
        </h2>
        <textarea
          rows="4"
          placeholder='[{"question": "...", "options": ["A", "B", "C", "D"], "answerIndex": 0, "hack": "..."}]'
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-mono"
        />
        <button
          disabled={uploadingJson}
          onClick={handleBulkJsonUpload}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs cursor-pointer"
        >
          {uploadingJson ? "আপলোড হচ্ছে..." : "JSON ডাটাবেসে ইমপোর্ট করো"}
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
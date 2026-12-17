import React, { useState, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiBookmark, FiMenu, FiX } from 'react-icons/fi';
import { FaSun, FaMoon } from 'react-icons/fa';

const Navbar = ({ isDarkMode, toggleTheme }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef(null);

  const linkClass = ({ isActive }) =>
    isActive
      ? 'text-emerald-500 dark:text-emerald-400 font-bold border-b-2 border-emerald-500 dark:border-emerald-400 pb-1'
      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors pb-1';

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // লোগোতে পরপর ৫ বার দ্রুত ক্লিক করলে গোপন Admin Studio ওপেন হবে
  const handleLogoClick = () => {
    closeMobileMenu();
    clickCountRef.current += 1;

    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      navigate('/admin-studio');
      return;
    }

    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 2000);
  };

  return (
    <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 sticky top-0 backdrop-blur-md z-50 transition-colors">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-2">
        
      {/* লোগো (Secret 5-Click Admin Trigger সহ) */}
<Link
  to="/"
  onClick={handleLogoClick}
  className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink select-none group"
>
  <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25 group-hover:shadow-emerald-400/40 group-hover:scale-105 transition-all duration-300 shrink-0 ring-1 ring-white/20">
    {/* কাস্টম ভেক্টর আইকন (গ্র্যাজুয়েশন ক্যাপ + বজ্রপাত) */}
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="w-6 h-6 text-slate-950 transition-transform duration-300 group-hover:rotate-3"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
    </svg>
    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-[9px] font-black shadow-md">
      ⚡
    </span>
  </div>

  <div className="min-w-0">
    <h1 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-tight truncate tracking-tight">
      Admission<span className="text-emerald-500 dark:text-emerald-400">Crack</span>
    </h1>
    <p className="text-[8px] sm:text-[10px] text-emerald-600 dark:text-emerald-400/90 font-semibold tracking-wider uppercase whitespace-nowrap">
      Smart Varsity Mission
    </p>
  </div>
</Link>

        {/* ডানপাশ: থিম টগল ও মেনু */}
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 shrink-0">
          
          {toggleTheme && (
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-yellow-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all shadow-sm cursor-pointer flex items-center justify-center shrink-0 relative z-10"
              title="Toggle Day/Night Mode"
            >
              {isDarkMode ? <FaSun className="text-xs sm:text-sm pointer-events-none" /> : <FaMoon className="text-xs sm:text-sm pointer-events-none" />}
            </button>
          )}

          {/* ডেস্কটপ মেনু লিঙ্ক (শুধুমাত্র স্টুডেন্টদের জন্য) */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-xs lg:text-sm font-semibold whitespace-nowrap">
            <NavLink to="/" className={linkClass}>Home</NavLink>
            <NavLink to="/science" end className={linkClass}>Science (বিজ্ঞান)</NavLink>
            <NavLink to="/arts" end className={linkClass}>Arts (মানবিক)</NavLink>
            <NavLink to="/science/mock" className={linkClass}>মক টেস্ট</NavLink>
            <NavLink to="/bookmarks" className={({ isActive }) => isActive ? 'text-amber-500 dark:text-amber-400 font-bold border-b-2 border-amber-500 dark:border-amber-400 pb-1 flex items-center gap-1' : 'text-slate-600 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors pb-1 flex items-center gap-1'}>
              <FiBookmark className="text-xs" /> রিভিশন হাব
            </NavLink>
          </nav>

          {/* মোবাইল মেনু বাটন */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
          >
            {isMobileMenuOpen ? <FiX className="text-lg pointer-events-none" /> : <FiMenu className="text-lg pointer-events-none" />}
          </button>
        </div>
      </div>

      {/* মোবাইল ড্রপডাউন মেনু */}
      {isMobileMenuOpen && (
        <div className="md:hidden w-full bg-white dark:bg-slate-900 border-t border-b border-slate-200 dark:border-slate-800 px-4 py-3 space-y-1.5 shadow-lg">
          <NavLink to="/" onClick={closeMobileMenu} className="block px-3 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-500 dark:hover:text-emerald-400">Home</NavLink>
          <NavLink to="/science" onClick={closeMobileMenu} className="block px-3.5 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-500 dark:hover:text-emerald-400">Science (বিজ্ঞান)</NavLink>
          <NavLink to="/arts" onClick={closeMobileMenu} className="block px-3.5 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-500 dark:hover:text-emerald-400">Arts (মানবিক)</NavLink>
          <NavLink to="/science/mock" onClick={closeMobileMenu} className="block px-3.5 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-500 dark:hover:text-emerald-400">মক টেস্ট</NavLink>
          <NavLink to="/bookmarks" onClick={closeMobileMenu} className="block px-3.5 py-2 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800">রিভিশন হাব</NavLink>
        </div>
      )}
    </header>
  );
};

export default Navbar;
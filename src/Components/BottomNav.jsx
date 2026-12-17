import React from "react";
import { NavLink } from "react-router-dom";
import { FiHome, FiCpu, FiBookOpen, FiCheckSquare, FiBookmark } from "react-icons/fi";

const BottomNav = () => {
  const navItems = [
    { to: "/", icon: <FiHome size={20} />, label: "হোম" },
    { to: "/science", icon: <FiCpu size={20} />, label: "বিজ্ঞান" },
    { to: "/arts", icon: <FiBookOpen size={20} />, label: "মানবিক" },
    { to: "/science/mock", icon: <FiCheckSquare size={20} />, label: "মক টেস্ট" },
    { to: "/bookmarks", icon: <FiBookmark size={20} />, label: "রিভিশন" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1.5 py-1.5 transition-colors">
      <div className="flex items-center justify-around">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                isActive
                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
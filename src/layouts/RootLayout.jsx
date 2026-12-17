import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import BottomNav from '../Components/BottomNav';
import AiSupportChat from '../Components/AiSupportChat';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const RootLayout = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 overflow-x-hidden pb-20 md:pb-0">
      <Navbar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

      <main className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 flex-grow">
        <Outlet />
      </main>

      <Footer />
      <AiSupportChat />
      <BottomNav />

      <ToastContainer
        position="top-right"
        autoClose={2000}
        theme={isDarkMode ? 'dark' : 'light'}
      />
    </div>
  );
};

export default RootLayout;
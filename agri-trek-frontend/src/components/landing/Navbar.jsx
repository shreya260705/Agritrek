import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Globe } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import AuthModal from '../auth/AuthModal';

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <>
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="fixed top-0 w-full z-50 border-b border-slate-200 dark:border-white/10 bg-white/80 dark:bg-neutral-950/60 backdrop-blur-md shadow-sm dark:shadow-2xl dark:shadow-emerald-950/20 transition-colors duration-500"
      >
        <div className="flex items-center justify-between px-8 py-4 w-full max-w-7xl mx-auto">
          <div className="text-xl font-black tracking-tighter text-primary uppercase flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <span className="text-primary text-xl leading-none font-sans">A</span>
            </div>
            Agri-Trek
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <a className="text-primary dark:text-emerald-400 font-bold border-b-2 border-primary pb-1 font-sans tracking-tight text-sm hover:brightness-110 transition-colors" href="#">Platform</a>
            <a className="text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white transition-colors font-sans tracking-tight text-sm font-medium" href="#features">GIS Solutions</a>
            <a className="text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white transition-colors font-sans tracking-tight text-sm font-medium" href="#schemes">Schemes</a>
            <a className="text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white transition-colors font-sans tracking-tight text-sm font-medium" href="#">Analytics</a>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={toggleTheme}
              className="p-2 text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-all duration-300"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <button className="p-2 text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-all duration-300 hidden sm:block">
              <Globe size={20} />
            </button>
            
            <a 
              href="/login"
              className="bg-primary/10 dark:bg-primary-container text-primary dark:text-on-primary-container px-5 py-2 rounded-full font-bold text-sm transition-transform hover:scale-105 active:scale-95 border border-primary/20 dark:border-transparent inline-block"
            >
              Get Started
            </a>
          </div>
        </div>
      </motion.nav>
    </>
  );
};

export default Navbar;

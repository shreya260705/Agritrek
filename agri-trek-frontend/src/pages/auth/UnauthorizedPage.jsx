import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldAlert, ChevronLeft } from 'lucide-react';

const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-red-500/20 rounded-full blur-[100px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10 text-center"
      >
        <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600 dark:text-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
          <ShieldAlert size={48} />
        </div>
        
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Access Denied</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
          You do not have the required security clearance to view this sector. Your attempt has been logged.
        </p>

        <Link 
          to="/"
          className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3 rounded-xl font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-transform"
        >
          <ChevronLeft size={18} /> Return to Safety
        </Link>
      </motion.div>
    </div>
  );
};

export default UnauthorizedPage;

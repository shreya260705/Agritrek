import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';

const InvalidLinkPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/80 dark:bg-black/40 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-10 shadow-2xl text-center">
          <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600 dark:text-red-400">
            <AlertTriangle size={48} strokeWidth={1.5} />
          </div>
          
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Link Invalid</h1>
          
          <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            This password reset link has expired, already been used, or is invalid. For your security, please request a new link.
          </p>

          <Link 
            to="/forgot-password"
            className="w-full bg-primary text-slate-950 font-black tracking-widest uppercase py-4 rounded-xl hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all flex justify-center items-center gap-2"
          >
            Request New Link
            <ArrowRight size={18} />
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default InvalidLinkPage;

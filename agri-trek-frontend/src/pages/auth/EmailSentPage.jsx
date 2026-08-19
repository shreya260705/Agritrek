import React from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { MailCheck, ArrowLeft } from 'lucide-react';

const EmailSentPage = () => {
  const location = useLocation();
  const email = location.state?.email;

  if (!email) {
    return <Navigate to="/forgot-password" />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/80 dark:bg-black/40 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-10 shadow-2xl text-center">
          <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600 dark:text-green-400">
            <MailCheck size={48} strokeWidth={1.5} />
          </div>
          
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Check Your Inbox</h1>
          
          <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            We've sent a secure password reset link to <br/>
            <span className="font-bold text-slate-900 dark:text-white">{email}</span>. <br/>
            Click the link in the email to set a new password.
          </p>

          <div className="space-y-4">
            <Link 
              to="/login"
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold py-4 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <ArrowLeft size={18} />
              Return to Login
            </Link>
            
            <p className="text-xs text-slate-400">
              Didn't receive the email? Check your spam folder or <Link to="/forgot-password" className="text-primary hover:underline">try again</Link>.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default EmailSentPage;

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const VerifyEmailPage = () => {
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const urlParams = new URLSearchParams(location.search);
  const email = location.state?.email || user?.email || urlParams.get('email');
  const token = urlParams.get('token');

  useEffect(() => {
    if (!email) {
      toast.error('No email found. Please login again.');
      navigate('/login');
    }
  }, [email, navigate]);

  useEffect(() => {
    if (token && email && !verifying) {
      verifyEmailLink(email, token);
    }
  }, [token, email]);

  const verifyEmailLink = async (verifyEmail, verifyToken) => {
    setVerifying(true);
    try {
      await api.post('/api/verify-email', { email: verifyEmail, token: verifyToken });
      toast.success('Account successfully verified! Login to continue.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid or expired verification link.');
      navigate('/login');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    try {
      await api.post('/api/resend-verification', { email });
      toast.success('A new verification link has been sent to your email.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/80 dark:bg-black/40 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-8 shadow-2xl text-center">
          {verifying ? (
             <div className="py-8">
               <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
               <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Verifying Email...</h1>
               <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">Please wait while we verify your account securely.</p>
             </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary">
                <MailCheck size={32} />
              </div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Check Your Email</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-4 text-sm leading-relaxed">
                We've sent a  verification link to <br/><span className="font-bold text-slate-900 dark:text-white">{email}</span>. <br/>Click the link in the email to instantly verify your account.
              </p>

              <button 
                onClick={handleResend}
                disabled={loading}
                className="w-full bg-primary text-slate-950 font-black tracking-widest uppercase py-4 rounded-xl hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all flex justify-center mt-8 disabled:opacity-70"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Resend Link'
                )}
              </button>
            </>
          )}
          
          {!verifying && (
            <div className="mt-6 text-center">
               <button onClick={() => { logout(); navigate('/login'); }} className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                 Use a different account
               </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyEmailPage;

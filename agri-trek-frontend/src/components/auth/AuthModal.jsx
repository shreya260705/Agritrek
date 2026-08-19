import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
  const [view, setView] = useState('login'); // login, register, forgot
  const { login, register } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (view === 'login') {
      await login(formData.email, formData.password);
      onClose();
    } else if (view === 'register') {
      await register(formData);
      onClose();
    } else if (view === 'forgot') {
      console.log("Request reset link for", formData.email);
      // Wait for backend implementation
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <motion.div 
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={20} />
            </button>

            <div className="p-8">
              <div className="text-center mb-8">
                <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary">
                  <ShieldCheck size={24} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  {view === 'login' ? 'Welcome Back' : view === 'register' ? 'Create Account' : 'Reset Password'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  {view === 'login' ? 'Enter your credentials to access the dashboard.' : 
                   view === 'register' ? 'Join the future of precision agriculture.' : 
                   'Enter your email to receive a reset token.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {view === 'register' && (
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      name="name"
                      placeholder="Full Name" 
                      onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-900 dark:text-white focus:outline-none focus:border-primary transition-colors"
                      required
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    name="email"
                    placeholder="Email Address" 
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-900 dark:text-white focus:outline-none focus:border-primary transition-colors"
                    required
                  />
                </div>

                {view !== 'forgot' && (
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                      type="password" 
                      name="password"
                      placeholder="Password" 
                      onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-900 dark:text-white focus:outline-none focus:border-primary transition-colors"
                      required
                    />
                  </div>
                )}

                {view === 'register' && (
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                      type="password" 
                      name="password_confirmation"
                      placeholder="Confirm Password" 
                      onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-10 pr-4 text-slate-900 dark:text-white focus:outline-none focus:border-primary transition-colors"
                      required
                    />
                  </div>
                )}

                {view === 'login' && (
                  <div className="text-right">
                    <button type="button" onClick={() => setView('forgot')} className="text-xs text-primary font-bold hover:underline">
                      Forgot Password?
                    </button>
                  </div>
                )}

                <button 
                  type="submit" 
                  className="w-full bg-primary text-slate-900 font-bold py-3 rounded-xl hover:brightness-110 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] mt-6"
                >
                  {view === 'login' ? 'Sign In' : view === 'register' ? 'Register' : 'Send Reset Link'}
                </button>
              </form>

              <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {view === 'login' ? (
                  <p>Don't have an account? <button onClick={() => setView('register')} className="text-primary font-bold hover:underline">Sign up</button></p>
                ) : (
                  <p>Already have an account? <button onClick={() => setView('login')} className="text-primary font-bold hover:underline">Sign in</button></p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;

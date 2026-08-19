import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, MapPin, Phone, Mail, Loader2, CheckCircle } from 'lucide-react';
import { MagneticButton, TiltCard } from '../ui/Interactions';
import api from '../../services/api';

const ContactSection = () => {
  const [focused, setFocused] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    farmerId: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: '' });

    try {
      const response = await api.post('/api/contact', formData);
      if (response.data.success) {
        setStatus({ type: 'success', message: 'Message sent successfully!' });
        setFormData({ name: '', farmerId: '', email: '', message: '' });
      } else {
        setStatus({ type: 'error', message: response.data.message || 'Failed to send message.' });
      }
    } catch (error) {
      console.error("Contact error:", error);
      setStatus({ type: 'error', message: error.response?.data?.message || 'Network error. Please try again.' });
    } finally {
      setLoading(false);
      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setStatus({ type: null, message: '' });
      }, 5000);
    }
  };

  return (
    <section className="py-32 bg-white dark:bg-[#0a0a0c] relative transition-colors duration-500 overflow-hidden" id="contact">
      
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-[100px] -translate-y-1/2 -translate-x-1/4"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-sm font-bold text-blue-500 dark:text-blue-400 uppercase tracking-widest mb-3">Get in Touch</h2>
          <h3 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Contact Administration</h3>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-light">
            Need support with scheme registration or platform access? Our regional offices are ready to assist.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-12 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 space-y-8"
          >
            <TiltCard>
              <div className="bg-slate-50 dark:bg-zinc-900/80 p-8 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xl">
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Regional Headquarters</h4>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white mb-1">Office Address</h5>
                      <p className="text-slate-600 dark:text-slate-400 font-light">Krishi Bhavan, Sector 17<br/>New Delhi, India 110001</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-agri-neon flex items-center justify-center flex-shrink-0">
                      <Phone size={24} />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white mb-1">Toll-Free Helpline</h5>
                      <p className="text-slate-600 dark:text-slate-400 font-light">1800-120-AGRI (2474)</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0">
                      <Mail size={24} />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white mb-1">Email Support</h5>
                      <p className="text-slate-600 dark:text-slate-400 font-light">shreyatpathi2005@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-3"
          >
            <div className="glass-panel dark:bg-[#111113]/80 p-8 md:p-10 rounded-3xl border border-slate-200 dark:border-zinc-800 shadow-2xl relative">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-t-3xl"></div>
              
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Send us a Message</h4>
              
              {status.message && (
                <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400'}`}>
                  {status.type === 'success' ? <CheckCircle size={20} /> : null}
                  <span className="text-sm font-semibold">{status.message}</span>
                </div>
              )}

              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="relative group">
                    <input 
                      type="text" 
                      id="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 dark:bg-[#0a0a0c] border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all peer placeholder-transparent"
                      placeholder="Name"
                      onFocus={() => setFocused('name')}
                      onBlur={() => setFocused(null)}
                    />
                    <label 
                      htmlFor="name" 
                      className={`absolute left-4 transition-all bg-slate-50 dark:bg-[#0a0a0c] px-1 -ml-1 ${formData.name || focused === 'name' ? '-top-2.5 text-xs text-emerald-500 dark:text-agri-neon' : 'top-3.5 text-base text-slate-400 dark:text-slate-500'} peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 dark:peer-focus:text-agri-neon`}
                    >
                      Full Name
                    </label>
                  </div>
                  <div className="relative group">
                    <input 
                      type="text" 
                      id="farmerId"
                      value={formData.farmerId}
                      onChange={handleInputChange}
                      onFocus={() => setFocused('farmerId')}
                      onBlur={() => setFocused(null)}
                      className="w-full bg-slate-50 dark:bg-[#0a0a0c] border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all peer placeholder-transparent"
                      placeholder="Farmer ID"
                    />
                    <label 
                      htmlFor="farmerId" 
                      className={`absolute left-4 transition-all bg-slate-50 dark:bg-[#0a0a0c] px-1 -ml-1 ${formData.farmerId || focused === 'farmerId' ? '-top-2.5 text-xs text-emerald-500 dark:text-agri-neon' : 'top-3.5 text-base text-slate-400 dark:text-slate-500'} peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 dark:peer-focus:text-agri-neon`}
                    >
                      Farmer ID (Optional)
                    </label>
                  </div>
                </div>

                <div className="relative group">
                  <input 
                    type="email" 
                    id="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    className="w-full bg-slate-50 dark:bg-[#0a0a0c] border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all peer placeholder-transparent"
                    placeholder="Email"
                  />
                  <label 
                    htmlFor="email" 
                    className={`absolute left-4 transition-all bg-slate-50 dark:bg-[#0a0a0c] px-1 -ml-1 ${formData.email || focused === 'email' ? '-top-2.5 text-xs text-emerald-500 dark:text-agri-neon' : 'top-3.5 text-base text-slate-400 dark:text-slate-500'} peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 dark:peer-focus:text-agri-neon`}
                  >
                    Email Address
                  </label>
                </div>

                <div className="relative group">
                  <textarea 
                    id="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={handleInputChange}
                    onFocus={() => setFocused('message')}
                    onBlur={() => setFocused(null)}
                    className="w-full bg-slate-50 dark:bg-[#0a0a0c] border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all peer placeholder-transparent resize-none"
                    placeholder="Message"
                  ></textarea>
                  <label 
                    htmlFor="message" 
                    className={`absolute left-4 transition-all bg-slate-50 dark:bg-[#0a0a0c] px-1 -ml-1 ${formData.message || focused === 'message' ? '-top-2.5 text-xs text-emerald-500 dark:text-agri-neon' : 'top-3.5 text-base text-slate-400 dark:text-slate-500'} peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 dark:peer-focus:text-agri-neon`}
                  >
                    Your Message
                  </label>
                </div>

                <MagneticButton className="w-full">
                  <button 
                    disabled={loading}
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-black py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group glow-border disabled:opacity-70"
                  >
                    {loading ? (
                      <>Sending... <Loader2 size={18} className="animate-spin" /></>
                    ) : (
                      <>Send Message <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></>
                    )}
                  </button>
                </MagneticButton>
              </form>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;

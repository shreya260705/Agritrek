import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, CheckCircle, Clock, BarChart3, Activity } from 'lucide-react';
import { TiltCard } from '../ui/Interactions';
import { useNavigate } from 'react-router-dom';

const FeaturesSection = () => {
  const navigate = useNavigate();

  return (
    <section className="max-w-7xl mx-auto px-8 py-24" id="features">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Farmer Registration */}
        <div className="md:col-span-4">
          <TiltCard>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card-stitch p-8 rounded-[2rem] flex flex-col justify-between h-full min-h-[350px] border border-slate-200 dark:border-white/10"
            >
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Farmer Registration</h3>
                <p className="text-slate-600 dark:text-on-surface-variant text-sm mb-6">Seamlessly onboard landowners through decentralized biometric verification.</p>
              </div>
              <div className="space-y-4 mt-auto">
                <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-2 rounded-xl flex items-center gap-3 focus-within:border-primary/50 transition-colors">
                  <div className="pl-2">
                    <UserPlus className="text-primary" size={20} />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Enter Aadhar/Tax ID" 
                    className="w-full bg-transparent border-none outline-none text-sm dark:text-white text-slate-800 placeholder-slate-400 py-2 pr-2"
                  />
                </div>
                <button 
                  onClick={() => navigate('/register')}
                  className="w-full py-4 bg-primary hover:bg-[#3ecb90] text-[#003824] border border-primary/20 rounded-xl text-sm font-bold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(78,222,163,0.3)] hover:scale-[1.02]"
                >
                  Begin Registration
                </button>
              </div>
            </motion.div>
          </TiltCard>
        </div>

        {/* GIS Verification */}
        <div className="md:col-span-8">
          <TiltCard>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass-card-stitch rounded-[2rem] relative overflow-hidden h-full min-h-[350px] border border-slate-200 dark:border-white/10"
            >
              <img 
                className="w-full h-full object-cover opacity-80 dark:opacity-60" 
                alt="GIS Map" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAJU93fE8XCL2eqseS7DlZc1U-jQ0PAyZMqcNKd_v6rRJjXzLQMSYmleLZ753r7KKixkNGEqjEs_I-7RTprMRqhBBklFzPoA6dH5kbdzogji7Kdh3CW5F9biLvw7b00nZjDqLThyGCLZYsm0QDbP9WeS9ffxQaRMEOot-CwYV9ngSCfkXTz6skoY6jLTYX5w8ZH5NoDDuCcWNGuXjemKOvGO9jOaiKPsqHjdAySw7QXh_RJZ7u5Jgfjc2AqNuF25t7XqLu_cR0w2O0" 
              />
              <div className="absolute top-6 left-6 flex items-center gap-2 bg-primary/20 backdrop-blur-md px-4 py-2 rounded-full border border-primary/30">
                <CheckCircle className="text-primary" size={16} />
                <span className="text-primary text-xs font-bold uppercase tracking-widest">GIS Verified Plot</span>
              </div>
              <div className="absolute bottom-6 left-6 right-6 p-6 glass-card-stitch bg-slate-50/90 dark:bg-black/50 rounded-2xl flex justify-between items-center border border-slate-200 dark:border-white/10">
                <div>
                  <h4 className="text-slate-900 dark:text-white font-bold">Vector Mapping</h4>
                  <p className="text-xs text-slate-600 dark:text-on-surface-variant">Plot 104-B: Delta Sector</p>
                </div>
                <span className="text-primary font-mono font-bold text-xl">48.2 HA</span>
              </div>
            </motion.div>
          </TiltCard>
        </div>

        {/* Admin Approval */}
        <div className="md:col-span-7">
          <TiltCard>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="glass-card-stitch p-8 rounded-[2rem] border border-slate-200 dark:border-white/10 h-full"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Workflow Status</h3>
                <span className="text-xs text-primary font-bold uppercase flex items-center gap-2">
                  <Activity size={14} className="animate-pulse" /> Live Updates
                </span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-100 dark:bg-white/5 rounded-xl border-l-4 border-primary shadow-sm">
                  <div className="flex items-center gap-4">
                    <CheckCircle className="text-primary" size={24} />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">Land Deed Verification</p>
                      <p className="text-[10px] text-slate-500 dark:text-on-surface-variant uppercase">Officer: Sarah J.</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-primary">COMPLETED</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-100 dark:bg-white/5 rounded-xl border-l-4 border-slate-300 dark:border-white/20 shadow-sm">
                  <div className="flex items-center gap-4">
                    <Clock className="text-slate-400 dark:text-on-surface-variant" size={24} />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">Physical Audit</p>
                      <p className="text-[10px] text-slate-500 dark:text-on-surface-variant uppercase">Inspector: Marc K.</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-500 dark:text-on-surface-variant">IN QUEUE</span>
                </div>
              </div>
            </motion.div>
          </TiltCard>
        </div>

        {/* Scheme Allocation */}
        <div className="md:col-span-5">
          <TiltCard>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="glass-card-stitch p-8 rounded-[2rem] flex flex-col justify-between border border-slate-200 dark:border-white/10 h-full"
            >
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <BarChart3 size={24} className="text-primary" /> Fund Allocation
                </h3>
                <p className="text-slate-600 dark:text-on-surface-variant text-sm">Real-time tracking of government subsidies across registered sectors.</p>
              </div>
              <div className="mt-8 relative h-32 flex items-end gap-2">
                <motion.div initial={{ height: 0 }} whileInView={{ height: '40%' }} className="flex-1 bg-slate-300 dark:bg-white/10 rounded-t-lg hover:bg-primary/50 transition-all"></motion.div>
                <motion.div initial={{ height: 0 }} whileInView={{ height: '85%' }} className="flex-1 bg-primary rounded-t-lg shadow-[0_0_15px_rgba(16,185,129,0.5)]"></motion.div>
                <motion.div initial={{ height: 0 }} whileInView={{ height: '60%' }} className="flex-1 bg-slate-300 dark:bg-white/10 rounded-t-lg hover:bg-primary/50 transition-all"></motion.div>
                <motion.div initial={{ height: 0 }} whileInView={{ height: '30%' }} className="flex-1 bg-slate-300 dark:bg-white/10 rounded-t-lg hover:bg-primary/50 transition-all"></motion.div>
                <motion.div initial={{ height: 0 }} whileInView={{ height: '75%' }} className="flex-1 bg-slate-300 dark:bg-white/10 rounded-t-lg hover:bg-primary/50 transition-all"></motion.div>
              </div>
              <div className="flex justify-between mt-4 text-[10px] text-slate-500 dark:text-on-surface-variant font-bold uppercase tracking-widest">
                <span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span>
              </div>
            </motion.div>
          </TiltCard>
        </div>

      </div>
    </section>
  );
};

export default FeaturesSection;

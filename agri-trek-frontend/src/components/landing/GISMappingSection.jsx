import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Layers, Satellite } from 'lucide-react';
import { TiltCard } from '../ui/Interactions';

const GISMappingSection = () => {
  return (
    <section className="bg-slate-100 dark:bg-surface-container-low py-24 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Precision GIS Dashboard</h2>
          <p className="text-slate-600 dark:text-on-surface-variant max-w-xl">Deep integration with satellite telemetry provides centimeter-level accuracy for land appraisal and environmental monitoring.</p>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Map Container */}
          <div className="lg:col-span-3 rounded-[2.5rem] overflow-hidden border border-slate-300 dark:border-white/10 relative h-[600px] shadow-2xl bg-slate-200 dark:bg-[#0b0c0e]">
            {/* Simulated Map View */}
            <motion.img 
              initial={{ scale: 1.1, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 0.4 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="w-full h-full object-cover dark:mix-blend-screen mix-blend-multiply" 
              alt="GIS Map" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLt-f9guWW3S028I7GBmkGQhrSznNRUTNlWVYI8X0aJb-9zhSkUHRoVZYjVfzdtC68K0wZaJT0R7_7B0b-p-rENeOqt41ot1sgV99pgMqVM598IWxo0Wyljy64nEdvCNnLbZeCIs0Z11TTB-IfXMhyZZ7b0ETNXqVXcI6WdleASZAVgfGHdIzOwGgkJCB4Br6IVFjiqcYd4xMejrxX9_Z83BEu0MzKslGyks7VuOHtwYskrtZLoPDjlSrPyGT6jyPUeGmHIjt5J54"
            />
            
            {/* Map Controls */}
            <div className="absolute top-8 left-8 flex flex-col gap-2">
              <button className="glass-card-stitch p-3 rounded-xl hover:bg-slate-300 dark:hover:bg-white/10 text-slate-900 dark:text-white border border-slate-400 dark:border-white/10 transition-colors"><Plus size={20} /></button>
              <button className="glass-card-stitch p-3 rounded-xl hover:bg-slate-300 dark:hover:bg-white/10 text-slate-900 dark:text-white border border-slate-400 dark:border-white/10 transition-colors"><Minus size={20} /></button>
              <button className="glass-card-stitch p-3 rounded-xl hover:bg-slate-300 dark:hover:bg-white/10 text-slate-900 dark:text-white border border-slate-400 dark:border-white/10 transition-colors mt-4"><Layers size={20} /></button>
            </div>
            
            {/* Polygon Label Overlay */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <div className="bg-primary/90 text-on-primary px-4 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase shadow-lg border border-primary">
                Active Parcel ID: #99021
              </div>
            </motion.div>
          </div>
          
          {/* Sidebar Metadata */}
          <div className="lg:col-span-1 space-y-6">
            <TiltCard>
              <motion.div 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="glass-card-stitch p-8 rounded-[2rem] border border-slate-300 dark:border-white/10 bg-white/50 dark:bg-transparent"
              >
                <h4 className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-6">Current Selection</h4>
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] text-slate-500 dark:text-on-surface-variant uppercase font-bold">Coordinates</label>
                    <p className="text-slate-900 dark:text-white font-mono text-lg mt-1">28.6139° N<br/>77.2090° E</p>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 dark:text-on-surface-variant uppercase font-bold">Total Area</label>
                    <p className="text-slate-900 dark:text-white font-mono text-lg mt-1">12.5 Hectares</p>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 dark:text-on-surface-variant uppercase font-bold">Soil Composition</label>
                    <div className="mt-2 flex gap-2">
                      <span className="bg-slate-200 dark:bg-white/5 px-2 py-1 rounded text-[10px] border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white">Clay-Loam</span>
                      <span className="bg-slate-200 dark:bg-white/5 px-2 py-1 rounded text-[10px] border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white">pH 6.8</span>
                    </div>
                  </div>
                </div>
                <hr className="my-8 border-slate-300 dark:border-white/10"/>
                <button className="w-full bg-primary text-on-primary py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:brightness-110 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  Verify Ownership
                </button>
              </motion.div>
            </TiltCard>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card-stitch p-6 rounded-2xl border border-slate-300 dark:border-white/5 flex items-center gap-4 bg-white/50 dark:bg-transparent"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <Satellite className="text-primary animate-pulse" size={24} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Live Telemetry</p>
                <p className="text-[10px] text-slate-500 dark:text-on-surface-variant">Update: 30s ago</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GISMappingSection;

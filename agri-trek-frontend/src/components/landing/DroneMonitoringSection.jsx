import React from 'react';
import { motion } from 'framer-motion';
import { Target, Droplets } from 'lucide-react';

const DroneMonitoringSection = () => {
  return (
    <section className="max-w-7xl mx-auto px-8 py-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="relative"
      >
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-[100px] animate-pulse"></div>
        {/* Radar Scanner Interface */}
        <div className="relative w-full aspect-square glass-card-stitch rounded-full border border-primary/30 flex items-center justify-center p-12 overflow-hidden shadow-[0_0_40px_rgba(16,185,129,0.2)]">
          <div className="absolute inset-0 border-2 border-primary/10 rounded-full animate-ping"></div>
          
          <div className="w-full h-full rounded-full border border-white/10 relative overflow-hidden bg-slate-900">
            <img 
              className="w-full h-full object-cover opacity-80 mix-blend-screen" 
              alt="NDVI Thermal Map" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDGScWeTAF7iGzXjcwK4xvHQV4Fk6uO34fI5GOjHxnBjAsy4kLCqhPtQ3vFTHYRuaZAy7f-4VBcSa2ff4sQrxbGck0-epkBHE99Gs45fsjo3rv4DX_FUCYiUrZQSCXbvOJq-0mGN3cCLhrzjD3fucN2DBt1HXPeUr3la5tGznqmZlE9fyoD0oTc2y16eg3UfV_qRydq951AZBy0P67UyCgViyupMSIpt9RqJTIMMCekyuqu8K7wyQUdovfARNzRoG1Ye7UbUlpaMws"
            />
            
            {/* Radar Line */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              className="absolute top-1/2 left-1/2 w-full h-[2px] bg-gradient-to-r from-primary to-transparent -translate-y-1/2 origin-left"
            >
              <div className="absolute top-0 right-0 w-[50px] h-[50px] bg-primary/30 rounded-full blur-md -translate-y-1/2"></div>
            </motion.div>
          </div>
          
          {/* Dynamic HUD */}
          <div className="absolute top-12 left-12 glass-card p-4 rounded-xl border border-primary/40 text-[10px] font-mono bg-black/60 text-white backdrop-blur-md">
            <div className="text-primary font-bold mb-1 animate-pulse">DRONE-04 STATUS</div>
            <div>ALTITUDE: 120M</div>
            <div>BATTERY: 88%</div>
          </div>
        </div>
      </motion.div>
      
      <div className="space-y-8">
        <motion.h2 
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="text-5xl font-black text-slate-900 dark:text-white leading-tight"
        >
          Autonomous Drone <br/>Surveillance & NDVI
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="text-slate-600 dark:text-on-surface-variant text-lg leading-relaxed"
        >
          Our proprietary NDVI (Normalized Difference Vegetation Index) algorithm analyzes spectral data from our drone fleet to detect crop stress weeks before it's visible to the human eye.
        </motion.p>
        
        <ul className="space-y-6">
          <motion.li 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <div className="mt-1 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Target className="text-primary" size={20} />
            </div>
            <div>
              <h4 className="text-slate-900 dark:text-white font-bold text-lg">Pest Hotspot Detection</h4>
              <p className="text-sm text-slate-600 dark:text-on-surface-variant mt-1">Identify localized infestations with thermal imaging before they spread across the sector.</p>
            </div>
          </motion.li>
          
          <motion.li 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <div className="mt-1 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Droplets className="text-primary" size={20} />
            </div>
            <div>
              <h4 className="text-slate-900 dark:text-white font-bold text-lg">Irrigation Optimization</h4>
              <p className="text-sm text-slate-600 dark:text-on-surface-variant mt-1">Analyze soil moisture content via multi-spectral sensors to automate precision watering.</p>
            </div>
          </motion.li>
        </ul>
      </div>
    </section>
  );
};

export default DroneMonitoringSection;

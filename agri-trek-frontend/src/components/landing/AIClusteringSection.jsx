import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Network, ArrowRight, Layers, Target } from 'lucide-react';
import { MagneticButton } from '../ui/Interactions';

const AIClusteringSection = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const generatePoints = (count, centerX, centerY, spread) => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: centerX + (Math.sin(i * 13) * spread * (i % 3 + 1) / 3),
      y: centerY + (Math.cos(i * 17) * spread * (i % 2 + 1) / 2),
    }));
  };

  const clusters = [
    { id: 1, points: generatePoints(30, 25, 30, 20), color: "fill-blue-500", stroke: "stroke-blue-500", bg: "bg-blue-500/10", text: "text-blue-500", label: "High Yield / High Moisture" },
    { id: 2, points: generatePoints(25, 75, 40, 15), color: "fill-emerald-500 dark:fill-agri-neon", stroke: "stroke-emerald-500 dark:stroke-agri-neon", bg: "bg-emerald-500/10", text: "text-emerald-500 dark:text-agri-neon", label: "Optimal Growth" },
    { id: 3, points: generatePoints(20, 45, 75, 18), color: "fill-rose-500", stroke: "stroke-rose-500", bg: "bg-rose-500/10", text: "text-rose-500", label: "Stress / Drought Risk" },
  ];

  return (
    <section className="py-32 bg-white dark:bg-[#09090b] relative transition-colors duration-500 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 font-semibold text-sm mb-6 border border-purple-500/20">
              <Network size={16} /> Data Intelligence
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 leading-[1.1] tracking-tight">
              K-Means <span className="text-gradient">Precision Clustering</span>
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 font-light leading-relaxed">
              Group farms dynamically based on multidimensional data including soil type, weather patterns, and crop history to distribute resources optimally and predict regional yields.
            </p>
            
            <ul className="space-y-4 mb-10">
              {[
                "Targeted resource distribution based on cluster needs",
                "Regional yield prediction accuracy improved by 40%",
                "Automated anomaly detection in established clusters"
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-agri-neon flex items-center justify-center flex-shrink-0">
                    <Target size={12} />
                  </div>
                  {item}
                </li>
              ))}
            </ul>

            <MagneticButton>
              <button className="flex items-center gap-2 text-slate-900 dark:text-white font-bold hover:text-emerald-500 dark:hover:text-agri-neon transition-colors group">
                View Data Models <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </MagneticButton>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative h-[500px] w-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#111113] p-6 shadow-2xl flex flex-col"
          >
            <div className="flex justify-between items-center mb-6 border-b border-slate-200 dark:border-zinc-800 pb-4">
              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers size={18} className="text-slate-500" /> Cluster Analysis: Region Alpha
              </h4>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500 dark:bg-agri-neon"></div>
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              </div>
            </div>

            <div className="flex-1 relative border-l-2 border-b-2 border-slate-200 dark:border-zinc-700 mt-4 mb-8 ml-8">
              <span className="absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 text-xs font-bold text-slate-400 uppercase tracking-widest">Moisture</span>
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-bold text-slate-400 uppercase tracking-widest">Soil Nitrogen (NDVI)</span>

              <div className="absolute inset-0 grid grid-cols-4 grid-rows-4">
                {[...Array(16)].map((_, i) => (
                  <div key={i} className="border-r border-t border-slate-200/50 dark:border-zinc-800/50 border-dashed"></div>
                ))}
              </div>

              {mounted && (
                <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {clusters.map((cluster) => (
                    <g key={cluster.id}>
                      <motion.circle 
                        cx={cluster.points[0].x} 
                        cy={cluster.points[0].y} 
                        r="30" 
                        fill="none" 
                        className={`${cluster.stroke} opacity-20`} 
                        strokeWidth="0.5" strokeDasharray="2,2"
                        initial={{ r: 0, opacity: 0 }}
                        whileInView={{ r: 35, opacity: 0.2 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                      />
                      
                      {cluster.points.map((point) => (
                        <motion.circle
                          key={point.id}
                          cx={point.x}
                          cy={point.y}
                          r="1.5"
                          className={`${cluster.color} filter drop-shadow-md`}
                          initial={{ opacity: 0, scale: 0 }}
                          whileInView={{ opacity: 0.8, scale: 1 }}
                          transition={{ delay: 0.5 + (point.id * 0.01), duration: 0.3 }}
                          whileHover={{ r: 4, opacity: 1 }}
                        />
                      ))}
                    </g>
                  ))}
                </svg>
              )}
            </div>

            <div className="flex justify-center gap-6 mt-auto">
              {clusters.map(cluster => (
                <div key={cluster.id} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${cluster.bg} border border-current ${cluster.text}`}></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">{cluster.label}</span>
                </div>
              ))}
            </div>

          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default AIClusteringSection;

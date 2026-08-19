import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, ShieldCheck, ChevronRight, Cpu, Rocket, MapPin, Activity, Target, Satellite, ChevronDown } from 'lucide-react';
import { MagneticButton } from '../ui/Interactions';
import { Link as ScrollLink } from 'react-scroll';

const HeroSection = () => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <header className="relative flex items-center justify-center overflow-hidden min-h-screen w-full bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
      
      {/* 1. Cinematic Background Video */}
      <div className="absolute inset-0 w-full h-full -z-30">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="object-cover w-full h-full opacity-30 dark:opacity-40 mix-blend-multiply dark:mix-blend-screen"
        >
          <source src="https://player.vimeo.com/external/475438865.hd.mp4?s=e8c253457a4ceb1a9eecdbba6e9ad89b6ab5033c&profile_id=175&oauth2_token_id=57447761" type="video/mp4" />
          <source src="https://assets.mixkit.co/videos/preview/mixkit-drone-view-of-a-field-of-crops-4264-large.mp4" type="video/mp4" />
        </video>
        {/* Overlays adapt to light/dark mode */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/90 via-slate-50/70 to-slate-50/95 dark:from-slate-950/90 dark:via-slate-950/60 dark:to-slate-950/95 transition-colors duration-500"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)]"></div>
      </div>
      
      {/* Dynamic Mouse Glow */}
      <motion.div 
        className="absolute w-[500px] h-[500px] bg-primary/30 dark:bg-primary/20 rounded-full blur-[150px] pointer-events-none -z-20 mix-blend-multiply dark:mix-blend-screen"
        animate={{
          x: mousePosition.x - 250,
          y: mousePosition.y - 250,
        }}
        transition={{ type: "tween", ease: "backOut", duration: 0.5 }}
      />

      <div className="max-w-7xl mx-auto px-8 w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 pt-24 pb-12 items-center">
        
        {/* ================= LEFT COLUMN: Typography & Actions ================= */}
        <div className="flex flex-col items-start text-left">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-6 inline-flex items-center gap-2 bg-slate-900/5 dark:bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-primary/30 shadow-[0_0_15px_rgba(16,185,129,0.1)] dark:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
          >
            <Satellite className="text-primary animate-pulse" size={16} />
            <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-[0.2em] bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-200">
              Agri-Trek AI Core Active
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-5xl md:text-6xl xl:text-7xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-[1.1]"
          >
            Predictive <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-primary to-teal-500 dark:from-emerald-400 dark:via-primary dark:to-teal-400 drop-shadow-[0_0_30px_rgba(16,185,129,0.3)] dark:drop-shadow-[0_0_30px_rgba(16,185,129,0.5)]">
              Agricultural
            </span> <br />
            Intelligence
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="max-w-xl text-slate-600 dark:text-slate-300 text-lg font-medium dark:font-light mb-10 leading-relaxed border-l-2 border-primary/50 pl-6 glass-card-stitch bg-slate-900/5 dark:bg-white/5 backdrop-blur-sm p-4 rounded-r-2xl"
          >
            Deploy autonomous drone swarms and centimeter-perfect GIS mapping to secure your land. Total situational awareness powered by deep learning.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <MagneticButton>
              <ScrollLink to="features" smooth={true} duration={800} offset={-80}>
                <button className="group relative w-full sm:w-auto bg-primary text-slate-950 px-8 py-4 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-3 overflow-hidden shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.6)] transition-all">
                  <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
                  Launch Dashboard <Rocket size={18} className="group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                </button>
              </ScrollLink>
            </MagneticButton>
            
            <MagneticButton>
              <button 
                onClick={() => setIsVideoOpen(true)}
                className="group relative w-full sm:w-auto glass-card-stitch px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-slate-800 dark:text-white border border-slate-300 dark:border-white/20 hover:bg-slate-200/50 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-3 backdrop-blur-xl bg-white/40 dark:bg-white/5"
              >
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Play size={18} className="text-primary group-hover:scale-110 transition-transform" /> View GIS Demo
              </button>
            </MagneticButton>
          </motion.div>
        </div>

        {/* ================= RIGHT COLUMN: Cinematic AI Dashboard ================= */}
        <div className="relative h-[600px] w-full hidden lg:flex items-center justify-center perspective-1000">
          
          {/* Main Holographic Container */}
          <motion.div 
            initial={{ opacity: 0, rotateX: 20, rotateY: -20, scale: 0.8 }}
            animate={{ opacity: 1, rotateX: 0, rotateY: 0, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
            className="relative w-full h-[500px] transform-gpu preserve-3d"
          >
            {/* Base Grid & Map Overlay */}
            <div className="absolute inset-0 rounded-3xl border border-primary/30 dark:border-primary/20 bg-white/40 dark:bg-black/40 backdrop-blur-md overflow-hidden shadow-[0_0_60px_rgba(16,185,129,0.15)] inner-glow">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLt-f9guWW3S028I7GBmkGQhrSznNRUTNlWVYI8X0aJb-9zhSkUHRoVZYjVfzdtC68K0wZaJT0R7_7B0b-p-rENeOqt41ot1sgV99pgMqVM598IWxo0Wyljy64nEdvCNnLbZeCIs0Z11TTB-IfXMhyZZ7b0ETNXqVXcI6WdleASZAVgfGHdIzOwGgkJCB4Br6IVFjiqcYd4xMejrxX9_Z83BEu0MzKslGyks7VuOHtwYskrtZLoPDjlSrPyGT6jyPUeGmHIjt5J54" 
                alt="Satellite Map" 
                className="w-full h-full object-cover opacity-80 dark:opacity-50 mix-blend-multiply dark:mix-blend-luminosity filter dark:contrast-125 dark:saturate-200"
              />
              <div className="absolute inset-0 bg-primary/5 dark:bg-primary/10 mix-blend-overlay"></div>
              
              {/* Rotating Radar Scan Effect */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute top-1/2 left-1/2 w-[800px] h-[800px] -translate-x-1/2 -translate-y-1/2 origin-center opacity-40 pointer-events-none"
                style={{
                  background: 'conic-gradient(from 0deg, transparent 70%, rgba(16, 185, 129, 0.1) 80%, rgba(16, 185, 129, 0.8) 100%)',
                  borderRadius: '50%'
                }}
              ></motion.div>

              {/* Glowing Land Boundaries (SVG Polygon) */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
                <motion.polygon 
                  points="100,50 300,80 350,250 200,350 50,200" 
                  fill="rgba(16, 185, 129, 0.1)"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  animate={{ strokeDashoffset: [0, 20] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                />
                
                {/* Drone Trajectory Path */}
                <motion.path 
                  d="M50,300 Q150,200 250,350 T380,100" 
                  fill="none" 
                  stroke="rgba(16,185,129,0.5)" 
                  strokeWidth="2" 
                  strokeDasharray="4,4"
                  className="dark:stroke-[rgba(255,255,255,0.3)]"
                />
                
                {/* Moving Drone Dot */}
                <motion.circle 
                  r="4" 
                  fill="#10b981" 
                  className="dark:fill-white drop-shadow-[0_0_10px_rgba(16,185,129,1)] dark:drop-shadow-[0_0_10px_rgba(255,255,255,1)]"
                >
                  <animateMotion 
                    dur="6s" 
                    repeatCount="indefinite" 
                    path="M50,300 Q150,200 250,350 T380,100"
                  />
                </motion.circle>
              </svg>

              {/* Pulsing GPS Marker */}
              <div className="absolute top-[35%] left-[60%] flex items-center justify-center">
                <div className="absolute w-8 h-8 bg-primary/40 rounded-full animate-ping"></div>
                <div className="w-3 h-3 bg-primary rounded-full shadow-[0_0_15px_rgba(16,185,129,1)] relative z-10 border border-white"></div>
              </div>
            </div>

            {/* Floating Analytics Card 1 */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-12 top-20 glass-card-stitch bg-white/90 dark:bg-black/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 p-4 rounded-2xl shadow-2xl w-56 z-20"
            >
              <div className="flex items-center gap-3 mb-3">
                <Target className="text-primary" size={16} />
                <h4 className="text-[10px] text-slate-800 dark:text-white font-bold uppercase tracking-widest">NDVI Biomass</h4>
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400">0.84</span>
                <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">Optimal</span>
              </div>
              <div className="w-full h-1 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[84%]"></motion.div>
              </div>
            </motion.div>

            {/* Floating Analytics Card 2 */}
            <motion.div 
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -right-8 bottom-20 glass-card-stitch bg-white/90 dark:bg-black/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 p-4 rounded-2xl shadow-2xl w-64 z-20"
            >
              <div className="flex items-center gap-3 mb-3">
                <Activity className="text-teal-500 dark:text-teal-400 animate-pulse" size={16} />
                <h4 className="text-[10px] text-slate-800 dark:text-white font-bold uppercase tracking-widest">Live Telemetry</h4>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs border-b border-slate-200 dark:border-white/10 pb-1">
                  <span className="text-slate-500 dark:text-slate-400">Drone Alpha</span>
                  <span className="text-slate-900 dark:text-white font-mono font-medium">Alt: 120m</span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-200 dark:border-white/10 pb-1">
                  <span className="text-slate-500 dark:text-slate-400">Signal Lock</span>
                  <span className="text-primary font-mono font-medium">99.9%</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Scan Rate</span>
                  <span className="text-slate-900 dark:text-white font-mono font-medium">24ms</span>
                </div>
              </div>
            </motion.div>

            {/* Scanning Laser Line */}
            <motion.div 
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_rgba(16,185,129,0.8)] z-10"
            ></motion.div>
          </motion.div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20"
      >
        <span className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Discover</span>
        <motion.div 
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-8 h-12 rounded-full border-2 border-slate-300 dark:border-white/20 flex justify-center p-1 backdrop-blur-sm bg-white/30 dark:bg-transparent"
        >
          <div className="w-1.5 h-3 bg-primary rounded-full shadow-[0_0_8px_rgba(16,185,129,1)]"></div>
        </motion.div>
      </motion.div>

      {/* Video Modal Overlay */}
      <AnimatePresence>
        {isVideoOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 md:p-10"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(16,185,129,0.2)]"
            >
              <button 
                onClick={() => setIsVideoOpen(false)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-primary text-white hover:text-black rounded-full backdrop-blur-md transition-colors border border-white/20"
              >
                <X size={24} />
              </button>
              <iframe 
                width="100%" 
                height="100%" 
                src="https://www.youtube.com/embed/Pj-hTWEJxcg?autoplay=1&mute=0&controls=1" 
                title="Agri-Trek Demo Video" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
                className="absolute inset-0"
              ></iframe>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default HeroSection;

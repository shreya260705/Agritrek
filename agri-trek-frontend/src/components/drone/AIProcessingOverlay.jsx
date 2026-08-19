import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, ScanLine, Satellite, Layers, Droplets } from 'lucide-react';

const AIProcessingOverlay = ({ isProcessing, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { text: 'Analyzing aerial imagery...', icon: Satellite, color: 'text-blue-400' },
    { text: 'Generating trajectory clusters...', icon: ScanLine, color: 'text-purple-400' },
    { text: 'Detecting productivity zones...', icon: Layers, color: 'text-primary' },
    { text: 'Processing irrigation coverage...', icon: Droplets, color: 'text-cyan-400' },
    { text: 'Calculating vegetation density...', icon: Cpu, color: 'text-emerald-400' },
  ];

  useEffect(() => {
    if (!isProcessing) return;

    setCurrentStep(0);
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete();
          }, 1500); // Wait a bit after the last step before completing
          return prev;
        }
        return prev + 1;
      });
    }, 2000); // 2 seconds per step

    return () => clearInterval(interval);
  }, [isProcessing, onComplete, steps.length]);

  if (!isProcessing) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-secondary/90 backdrop-blur-xl flex items-center justify-center overflow-hidden"
    >
      {/* Grid Background Effect */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
      
      {/* Radar Sweep Effect */}
      <div className="absolute w-[800px] h-[800px] rounded-full border border-primary/20 flex items-center justify-center">
        <div className="absolute w-[600px] h-[600px] rounded-full border border-primary/30"></div>
        <div className="absolute w-[400px] h-[400px] rounded-full border border-primary/40"></div>
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute w-[800px] h-[800px] rounded-full"
          style={{ background: 'conic-gradient(from 0deg, transparent 0deg, transparent 270deg, rgba(78, 222, 163, 0.3) 360deg)' }}
        ></motion.div>
      </div>

      <div className="relative z-10 text-center max-w-lg w-full px-6">
        <div className="relative w-32 h-32 mx-auto mb-8 flex items-center justify-center">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-primary/20 rounded-full blur-2xl"
          ></motion.div>
          <div className="bg-[#1b1c1e] p-6 rounded-2xl border border-primary/30 relative z-10">
            <Cpu className="text-primary animate-pulse" size={48} />
          </div>
        </div>

        <h2 className="text-3xl font-black text-white mb-8 tracking-wider font-mono">AI INTELLIGENCE</h2>

        <div className="bg-[#1b1c1e] border border-white/10 rounded-2xl p-6 relative overflow-hidden">
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 h-1 bg-white/5 w-full">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: '0%' }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            ></motion.div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center gap-4 py-4"
            >
              {steps[currentStep] && (
                <>
                  <div className={`p-4 rounded-xl bg-white/5 ${steps[currentStep].color}`}>
                    {React.createElement(steps[currentStep].icon, { size: 32 })}
                  </div>
                  <p className="text-xl text-white font-mono tracking-tight">
                    {steps[currentStep].text}
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default AIProcessingOverlay;

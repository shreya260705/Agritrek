import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardEdit, Satellite, UserCheck, ShieldCheck } from 'lucide-react';
import { TiltCard } from '../ui/Interactions';

const HowItWorksSection = () => {
  const steps = [
    {
      icon: ClipboardEdit,
      title: "Farmer Registration",
      desc: "Farmers register via the portal or mobile app, submitting KYC and basic land details."
    },
    {
      icon: Satellite,
      title: "GIS & Drone Verification",
      desc: "Land boundaries are automatically mapped via satellite and verified by drone analytics."
    },
    {
      icon: UserCheck,
      title: "Admin Approval",
      desc: "Regional officers review the AI-verified data and approve the farmer's profile."
    },
    {
      icon: ShieldCheck,
      title: "Scheme Allocation",
      desc: "Eligible schemes and subsidies are automatically mapped to the verified profile."
    }
  ];

  return (
    <section className="py-32 bg-white dark:bg-[#09090b] relative transition-colors duration-500 overflow-hidden">
      
      {/* Background connector line */}
      <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-slate-200 dark:via-zinc-800 to-transparent -translate-y-1/2 hidden lg:block"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-sm font-bold text-emerald-500 dark:text-agri-neon uppercase tracking-widest mb-3">Workflow</h2>
          <h3 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Streamlined Operational Flow</h3>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-light">
            From initial registration to direct benefit transfer, the entire process is digitized, verified, and automated.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              className="relative"
            >
              <TiltCard className="h-full">
                <div className="bg-slate-50 dark:bg-[#111113] border border-slate-200 dark:border-zinc-800 rounded-2xl p-8 h-full flex flex-col items-center text-center relative group hover:border-emerald-500/50 dark:hover:border-agri-neon/50 transition-colors">
                  
                  {/* Step Number Indicator */}
                  <div className="absolute -top-4 -left-4 w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black font-bold flex items-center justify-center text-sm shadow-lg z-10 group-hover:scale-110 transition-transform">
                    {index + 1}
                  </div>

                  <div className="w-16 h-16 rounded-2xl bg-white dark:bg-zinc-900 shadow-sm border border-slate-100 dark:border-zinc-800 flex items-center justify-center text-slate-700 dark:text-slate-300 mb-6 group-hover:text-emerald-500 dark:group-hover:text-agri-neon transition-colors">
                    <step.icon size={32} />
                  </div>
                  
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{step.title}</h4>
                  <p className="text-slate-600 dark:text-slate-400 font-light text-sm">{step.desc}</p>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;

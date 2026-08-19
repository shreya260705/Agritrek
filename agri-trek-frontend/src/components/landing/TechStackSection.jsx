import React from 'react';
import { motion } from 'framer-motion';
import { Layers, Database, Code2, Cpu, Globe, Server } from 'lucide-react';

const TechStackSection = () => {
  const technologies = [
    { name: "React.js", category: "Frontend Core", icon: Code2, color: "text-blue-500", bg: "bg-blue-500/10" },
    { name: "Tailwind CSS", category: "Styling", icon: Layers, color: "text-cyan-500", bg: "bg-cyan-500/10" },
    { name: "Framer Motion", category: "Animations", icon: Globe, color: "text-purple-500", bg: "bg-purple-500/10" },
    { name: "Laravel", category: "Backend API", icon: Server, color: "text-red-500", bg: "bg-red-500/10" },
    { name: "MongoDB", category: "Database", icon: Database, color: "text-emerald-500 dark:text-agri-neon", bg: "bg-emerald-500/10 dark:bg-agri-neon/10" },
    { name: "Python", category: "AI / ML / GIS", icon: Cpu, color: "text-amber-500", bg: "bg-amber-500/10" }
  ];

  return (
    <section className="py-24 bg-white dark:bg-[#09090b] border-t border-slate-100 dark:border-zinc-800 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Built with Modern Technology</h3>
          <p className="text-slate-500 dark:text-slate-400 font-light">A robust, scalable stack designed for high-performance data processing.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {technologies.map((tech, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-slate-50 dark:bg-zinc-900/50 px-6 py-4 rounded-xl border border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md dark:shadow-none dark:hover:border-zinc-700 transition-all flex items-center gap-4 min-w-[200px]"
            >
              <div className={`p-2 rounded-lg ${tech.bg} ${tech.color}`}>
                <tech.icon size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-white text-sm">{tech.name}</h4>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">{tech.category}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStackSection;

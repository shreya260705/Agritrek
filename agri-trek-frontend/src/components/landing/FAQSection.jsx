import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: "How does the AI drone monitoring work?",
      answer: "Our system integrates with commercial agricultural drones. You upload the flight path, the drone captures multispectral imagery, and our Python-based AI backend analyzes the images for crop stress, pest infestations, and irrigation needs, returning a visual heatmap to your dashboard."
    },
    {
      question: "Is my land data secure and private?",
      answer: "Yes. All land records and personal KYC details are encrypted. Only authorized administrators and you have access to your specific data. We comply with all national data protection guidelines for agricultural records."
    },
    {
      question: "How do I apply for government schemes through Agri-Trek?",
      answer: "Once your profile and land records are verified by the local administration, the 'Schemes' section will automatically show you subsidies you are eligible for. You can apply with a single click, and the system automatically forwards your verified data to the respective department."
    },
    {
      question: "Do I need a continuous internet connection?",
      answer: "The mobile application has an offline mode for field data collection. It syncs with the central server automatically once you are back in an area with internet connectivity."
    }
  ];

  return (
    <section className="py-32 bg-slate-50 dark:bg-[#050505] relative transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-agri-neon mb-6">
            <HelpCircle size={24} />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-slate-600 dark:text-slate-400 font-light text-lg">Everything you need to know about the Agri-Trek platform.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-hidden transition-all duration-300 ${openIndex === index ? 'bg-white dark:bg-zinc-900 shadow-lg dark:shadow-[0_0_20px_rgba(0,0,0,0.5)] border-emerald-500/30 dark:border-agri-neon/30' : 'bg-slate-50 dark:bg-[#0a0a0c] hover:bg-white dark:hover:bg-zinc-900'}`}
            >
              <button 
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none group"
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
              >
                <span className={`font-bold transition-colors ${openIndex === index ? 'text-emerald-600 dark:text-agri-neon' : 'text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-agri-neon'}`}>
                  {faq.question}
                </span>
                <ChevronDown 
                  className={`flex-shrink-0 transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-emerald-600 dark:text-agri-neon' : 'text-slate-400 dark:text-slate-500'}`} 
                  size={20} 
                />
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 font-light leading-relaxed border-t border-slate-100 dark:border-zinc-800/50 pt-4 mt-2">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;

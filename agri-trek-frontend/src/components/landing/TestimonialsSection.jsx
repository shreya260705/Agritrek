import React from 'react';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { TiltCard } from '../ui/Interactions';

const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Ramesh Kumar",
      role: "Farmer, Punjab",
      image: "https://i.pravatar.cc/150?img=11",
      quote: "Agri-Trek made it incredibly easy to map my land and apply for the PM-KISAN scheme directly from my phone. The drone analysis caught a pest issue early, saving my entire wheat crop.",
      rating: 5
    },
    {
      name: "Suresh Patel",
      role: "Agricultural Officer",
      image: "https://i.pravatar.cc/150?img=12",
      quote: "The clustering and dashboard features allow us to monitor an entire district's crop health in real-time. It has revolutionized how we distribute resources and subsidies.",
      rating: 5
    },
    {
      name: "Anita Singh",
      role: "Farmer, Maharashtra",
      image: "https://i.pravatar.cc/150?img=5",
      quote: "I received my crop insurance claim within weeks because the satellite data already proved the drought impact on my farm. No more running to government offices.",
      rating: 4
    }
  ];

  return (
    <section className="py-32 bg-slate-50 dark:bg-[#0a0a0c] relative transition-colors duration-500 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-sm font-bold text-emerald-500 dark:text-agri-neon uppercase tracking-widest mb-3">Testimonials</h2>
          <h3 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Trusted by Thousands</h3>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-light">
            Hear from the farmers and officials who are using Agri-Trek to transform agricultural management.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              className="h-full"
            >
              <TiltCard className="h-full">
                <div className="glass-panel dark:bg-zinc-900/50 rounded-2xl p-8 h-full flex flex-col relative group hover:border-emerald-500/30 dark:hover:border-agri-neon/30 transition-colors">
                  <Quote className="absolute top-6 right-6 text-slate-200 dark:text-zinc-800 w-12 h-12 group-hover:text-emerald-100 dark:group-hover:text-agri-neon/10 transition-colors" />
                  
                  <div className="flex gap-1 mb-6 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} fill={i < testimonial.rating ? "currentColor" : "none"} className={i >= testimonial.rating ? "text-slate-300 dark:text-zinc-700" : ""} />
                    ))}
                  </div>
                  
                  <p className="text-slate-700 dark:text-slate-300 font-light mb-8 flex-1 text-lg leading-relaxed relative z-10">
                    "{testimonial.quote}"
                  </p>
                  
                  <div className="flex items-center gap-4 mt-auto">
                    <img src={testimonial.image} alt={testimonial.name} className="w-12 h-12 rounded-full border-2 border-slate-200 dark:border-zinc-700" />
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">{testimonial.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;

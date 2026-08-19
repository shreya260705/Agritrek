import React from 'react';
import { motion } from 'framer-motion';
import { Banknote, ShieldCheck, Box, ChevronRight, Leaf, Droplet, Sun, FileText } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import { useNavigate } from 'react-router-dom';
import 'swiper/css';

const BeneficiarySchemesSection = () => {
  const navigate = useNavigate();
  
  const mockSchemes = [
    {
      title: "PM-Kisan Verification",
      desc: "Direct income support for small-holder farmers via land-linked GIS data.",
      icon: Banknote,
      type: "Income Support"
    },
    {
      title: "Crop Insurance Payout",
      desc: "Automated damage assessment using satellite imagery for faster claims.",
      icon: ShieldCheck,
      type: "Insurance"
    },
    {
      title: "Seed Subsidy 2024",
      desc: "Distribution of high-yield drought resistant seeds for the Rabi season.",
      icon: Box,
      type: "Subsidy"
    },
    {
      title: "Organic Fertilizer Grant",
      desc: "Financial assistance for adopting 100% organic compost and natural farming.",
      icon: Leaf,
      type: "Grant"
    },
    {
      title: "Micro-Irrigation Setup",
      desc: "Subsidies for drip and sprinkler irrigation systems to conserve water.",
      icon: Droplet,
      type: "Infrastructure"
    },
    {
      title: "Solar Pump Scheme",
      desc: "Installation of solar-powered water pumps for off-grid farmlands.",
      icon: Sun,
      type: "Green Energy"
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-8 py-24 border-t border-slate-200 dark:border-white/5 overflow-hidden" id="schemes">
      <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="max-w-xl"
        >
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Active Beneficiary Schemes</h2>
          <p className="text-slate-600 dark:text-on-surface-variant">Track government disbursements and scheme eligibility with end-to-end transparency.</p>
        </motion.div>
        
        <motion.button 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/login')}
          className="bg-slate-200 dark:bg-white/5 border border-slate-300 dark:border-white/10 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest text-slate-800 dark:text-white hover:bg-slate-300 dark:hover:bg-white/10 transition-all flex items-center gap-2"
        >
          View All Schemes <ChevronRight size={14} />
        </motion.button>
      </div>
      
      <div className="w-full relative -mx-4 px-4 sm:mx-0 sm:px-0">
        <style>
          {`
            .continuous-swiper .swiper-wrapper {
              transition-timing-function: linear !important;
            }
          `}
        </style>
        <Swiper
          modules={[Autoplay]}
          spaceBetween={20}
          slidesPerView={1}
          speed={3000}
          autoplay={{ 
            delay: 0, 
            disableOnInteraction: false
          }}
          loop={true}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 }
          }}
          className="w-full py-4 continuous-swiper"
        >
          {mockSchemes.map((scheme, idx) => {
            const Icon = scheme.icon || FileText;
            
            return (
              <SwiperSlide key={idx} className="h-auto">
                <div 
                  className="h-full bg-slate-50 dark:bg-[#0d0e10] border border-slate-100 dark:border-white/5 rounded-2xl p-5 flex flex-col transition-transform hover:-translate-y-1 hover:shadow-lg dark:hover:border-primary/30 cursor-pointer" 
                  onClick={() => navigate('/login')}
                >
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                     <Icon size={24} />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2 mb-2">{scheme.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-[#bbcabf] line-clamp-2 mb-4 flex-1">
                     {scheme.desc}
                  </p>
                  <div className="flex justify-between items-center mt-auto pt-2 border-t border-slate-200/50 dark:border-white/5">
                     <span className="text-[10px] font-bold px-2 py-1 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white rounded uppercase tracking-wider">
                        {scheme.type}
                     </span>
                     <span className="text-xs font-semibold text-primary flex items-center gap-1">
                        Apply <ChevronRight size={14} />
                     </span>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </section>
  );
};

export default BeneficiarySchemesSection;

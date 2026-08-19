import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { Map, FileText, Activity, CloudRain, ChevronRight, Plus, Loader2, ThermometerSun, Droplets, Wind, Zap, Scan, Search, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lands, setLands] = useState([]);
  const [activeSchemes, setActiveSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [landsRes, schemesRes] = await Promise.all([
            api.get('/api/lands'),
            api.get('/api/schemes')
        ]);
        
        if (landsRes.data.success) {
          setLands(landsRes.data.data);
        }
        
        if (schemesRes.data.success) {
          const schemes = Array.isArray(schemesRes.data.data) ? schemesRes.data.data : schemesRes.data.data.data;
          setActiveSchemes(schemes.filter(s => s.status === 'active' || s.is_active));
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const totalArea = lands.reduce((acc, land) => acc + (land.area_acres || 0), 0).toFixed(1);
  const activeCrops = new Set(lands.map(l => l.crop_type).filter(Boolean)).size;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-1/3 bg-slate-200 dark:bg-white/10 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-white/10 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-200 dark:bg-white/10 rounded-3xl"></div>
          <div className="h-80 bg-slate-200 dark:bg-white/10 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  // EMPTY STATE: If no lands registered
  if (lands.length === 0) {
    return (
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="flex flex-col items-center justify-center h-[80vh] text-center">
        <motion.div variants={itemVariants} className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6 border border-primary/20">
          <Map className="text-primary" size={40} />
        </motion.div>
        <motion.h1 variants={itemVariants} className="text-4xl font-black text-slate-900 dark:text-white mb-4">Welcome to Agri-Trek, {user?.name}!</motion.h1>
        <motion.p variants={itemVariants} className="text-slate-500 dark:text-[#bbcabf] max-w-lg mb-8 text-lg">
          Your intelligent farming journey begins here. To unlock analytics, AI insights, and scheme recommendations, please register your first plot of land.
        </motion.p>
        <motion.button 
          variants={itemVariants}
          onClick={() => navigate('/dashboard/land/add')}
          className="bg-primary hover:bg-[#3ecb90] text-[#003824] px-8 py-4 rounded-xl font-black text-lg flex items-center gap-3 transition-transform hover:scale-105 shadow-[0_0_20px_rgba(78,222,163,0.4)]"
        >
          <Plus size={24} /> Register Your First Land
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-10"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Welcome back, {user?.name}!</h1>
          <p className="text-slate-500 dark:text-[#bbcabf] mt-1">Here is your farm's intelligence overview for today.</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm">
           <CloudRain className="text-primary" size={18} />
           <span className="text-slate-700 dark:text-white">Clear, 24°C</span>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Land Area", value: totalArea, unit: "Acres", icon: Map, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20" },
          { label: "Active Crops", value: activeCrops.toString(), unit: "Varieties", icon: FileText, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" },
          { label: "Crop Health", value: "98", unit: "% Optimal", icon: Activity, color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" },
          { label: "AI Insights", value: "3", unit: "New Alerts", icon: Activity, color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-400/20" },
        ].map((stat, i) => (
          <motion.div 
            key={i} 
            variants={itemVariants}
            className={`p-6 rounded-2xl border ${stat.border} bg-white dark:${stat.bg} ${stat.color.replace('text-', 'bg-').replace('400', '50')} dark:bg-transparent backdrop-blur-sm relative overflow-hidden group hover:scale-[1.02] transition-transform shadow-sm`}
          >
            <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity">
               <stat.icon size={80} />
            </div>
            <h3 className="text-slate-500 dark:text-[#bbcabf] text-sm font-bold uppercase tracking-wider mb-2">{stat.label}</h3>
            <p className={`text-4xl font-black ${stat.color}`}>{stat.value} <span className="text-sm text-slate-400 dark:text-[#bbcabf] font-normal">{stat.unit}</span></p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart / Map Area */}
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 rounded-3xl p-6 relative overflow-hidden shadow-sm flex flex-col">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 mix-blend-overlay pointer-events-none"></div>
           <div className="flex justify-between items-center mb-6 relative z-10">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">GIS Land Overview</h2>
              <button onClick={() => navigate('/dashboard/drone-monitoring')} className="text-primary hover:text-emerald-600 dark:hover:text-white transition-colors flex items-center gap-1 text-sm font-semibold">
                Open AI Precision Map <ChevronRight size={16} />
              </button>
           </div>
           
           <div className="flex-1 min-h-[300px] rounded-xl bg-slate-50 dark:bg-[#0d0e10] border border-slate-100 dark:border-white/5 relative flex items-center justify-center overflow-hidden">
             <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
             
             {/* Radar / Scanner Animation */}
             <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 2.5, 2.5], opacity: [0.8, 0.2, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeOut" }}
                  className="w-24 h-24 border border-primary/50 dark:border-primary rounded-full absolute"
                />
                <motion.div
                  animate={{ scale: [1, 2, 2], opacity: [0.8, 0.2, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeOut", delay: 1 }}
                  className="w-16 h-16 border-2 border-emerald-500/50 dark:border-emerald-400 rounded-full absolute"
                />
                
                {/* Crosshairs */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 dark:opacity-40">
                   <div className="w-full h-[1px] bg-primary absolute"></div>
                   <div className="h-full w-[1px] bg-primary absolute"></div>
                </div>

                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="w-32 h-32 rounded-full border-t-2 border-r-2 border-primary/30 absolute"
                />
             </div>

             {/* Scanning line */}
             <motion.div
                animate={{ y: ['-150px', '150px'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", repeatType: "reverse" }}
                className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_rgba(78,222,163,0.8)] z-10"
             />

             <div className="text-center relative z-20 bg-white/80 dark:bg-[#0d0e10]/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-lg">
                <Scan className="mx-auto text-primary mb-2" size={32} />
                <p className="text-slate-900 dark:text-white font-bold text-sm">Live Monitoring Active</p>
                <p className="text-slate-500 dark:text-[#bbcabf] font-mono text-xs mt-1">Satellite sync completed.</p>
                <button onClick={() => navigate('/dashboard/drone-monitoring')} className="mt-4 px-5 py-2 bg-primary/10 hover:bg-primary border border-primary/50 hover:border-primary text-primary hover:text-[#003824] rounded-xl text-xs font-bold transition-all shadow-sm">
                  Launch Drone Scanner
                </button>
             </div>
           </div>
        </motion.div>

        {/* Notifications / Mini AI Panel */}
        <motion.div variants={itemVariants} className="bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 rounded-3xl p-6 flex flex-col shadow-sm">
           <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">AI Recommendations</h2>
           
           <div className="flex-1 space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0d0e10] border border-slate-100 dark:border-white/5 border-l-2 border-l-primary hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer shadow-sm" onClick={() => navigate('/dashboard/bot')}>
                 <p className="text-sm text-slate-900 dark:text-white font-semibold flex items-center gap-2"><Activity size={16} className="text-primary"/> Irrigation Alert</p>
                 <p className="text-xs text-slate-500 dark:text-[#bbcabf] mt-1">
                   {lands.length > 0 
                      ? `Based on remote sensing, soil moisture is dropping in ${lands[0]?.title || 'your plot'}. Suggest activating irrigation for 2 hours to protect your ${lands[0]?.crop_type || 'crop'}.`
                      : 'Please register your land to receive AI-powered irrigation alerts.'}
                 </p>
              </div>
              
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0d0e10] border border-slate-100 dark:border-white/5 border-l-2 border-l-blue-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer shadow-sm" onClick={() => navigate('/dashboard/schemes')}>
                 <p className="text-sm text-slate-900 dark:text-white font-semibold flex items-center gap-2"><Award size={16} className="text-blue-400"/> Scheme Eligibility</p>
                 <p className="text-xs text-slate-500 dark:text-[#bbcabf] mt-1">
                   {lands.length > 0 && lands[0].status !== 'rejected'
                     ? `Because your plot '${lands[0].title}' has ${lands[0].soil_type || 'specific'} soil and ${lands[0].water_availability?.toLowerCase() || 'certain'} water availability, you have high-match scheme recommendations pending. Tap to apply.`
                     : 'Register and verify a plot of land to unlock intelligent scheme recommendations tailored to your farm.'}
                 </p>
              </div>
           </div>
        </motion.div>
      </div>

      {/* Active Schemes Carousel */}
      {activeSchemes.length > 0 && (
        <motion.div variants={itemVariants} className="bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-sm">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="text-primary" size={24} /> 
                Active Beneficiary Schemes
              </h2>
              <button onClick={() => navigate('/dashboard/schemes')} className="text-slate-500 hover:text-primary transition-colors text-sm font-semibold">
                View All
              </button>
           </div>
           
           <div className="w-full relative">
              <Swiper
                 modules={[Autoplay]}
                 spaceBetween={20}
                 slidesPerView={1}
                 autoplay={{ delay: 3000, disableOnInteraction: false }}
                 loop={true}
                 breakpoints={{
                   640: { slidesPerView: 2 },
                   1024: { slidesPerView: 3 },
                   1280: { slidesPerView: 4 }
                 }}
                 className="w-full"
              >
                 {activeSchemes.map((scheme, idx) => (
                    <SwiperSlide key={scheme._id || idx} className="h-auto">
                       <div className="h-full bg-slate-50 dark:bg-[#0d0e10] border border-slate-100 dark:border-white/5 rounded-2xl p-5 flex flex-col transition-transform hover:-translate-y-1 hover:shadow-lg dark:hover:border-primary/30 cursor-pointer" onClick={() => navigate('/dashboard/schemes')}>
                          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                             <FileText size={24} />
                          </div>
                          <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2 mb-2">{scheme.title}</h3>
                          <p className="text-xs text-slate-500 dark:text-[#bbcabf] line-clamp-2 mb-4 flex-1">
                             {scheme.description || 'Government backed agricultural scheme designed to support local farmers.'}
                          </p>
                          <div className="flex justify-between items-center mt-auto">
                             <span className="text-[10px] font-bold px-2 py-1 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white rounded uppercase tracking-wider">
                                {scheme.type || 'Subsidy'}
                             </span>
                             <span className="text-xs font-semibold text-primary flex items-center gap-1">
                                Apply <ChevronRight size={14} />
                             </span>
                          </div>
                       </div>
                    </SwiperSlide>
                 ))}
              </Swiper>
           </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions & Weather Mini-Panel */}
        <motion.div variants={itemVariants} className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-6">
           <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg hover:shadow-xl transition-shadow md:col-span-1">
              <div className="absolute top-[-20%] right-[-20%] w-32 h-32 bg-white/20 blur-[30px] rounded-full"></div>
              <h3 className="font-bold opacity-90 mb-4">Local Weather</h3>
              <div className="flex items-center gap-4">
                 <CloudRain size={40} className="text-white" />
                 <div>
                    <p className="text-3xl font-black">24°C</p>
                    <p className="text-sm opacity-80">Light Rain Expected</p>
                 </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm opacity-90 border-t border-white/20 pt-4">
                 <div className="flex items-center gap-2"><Droplets size={16}/> 78% Hum</div>
                 <div className="flex items-center gap-2"><Wind size={16}/> 12 km/h</div>
              </div>
           </div>

           <div className="bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-sm md:col-span-3 flex flex-col justify-center">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                 {[
                   { icon: Plus, label: "Register Land", path: "/dashboard/land/add", color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
                   { icon: Search, label: "Find Schemes", path: "/dashboard/schemes", color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
                   { icon: Zap, label: "Ask Agri-Bot", path: "/dashboard/bot", color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10" },
                   { icon: Activity, label: "View Reports", path: "/dashboard/applications", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10" },
                 ].map((action, idx) => (
                    <button 
                      key={idx}
                      onClick={() => navigate(action.path)}
                      className="flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/20 hover:bg-slate-50 dark:hover:bg-white/5 transition-all group"
                    >
                       <div className={`p-3 rounded-xl ${action.bg} ${action.color} group-hover:scale-110 transition-transform`}>
                          <action.icon size={24} />
                       </div>
                       <span className="text-xs font-semibold text-slate-700 dark:text-[#bbcabf]">{action.label}</span>
                    </button>
                 ))}
              </div>
           </div>
        </motion.div>
      </div>

    </motion.div>
  );
};

export default FarmerDashboard;

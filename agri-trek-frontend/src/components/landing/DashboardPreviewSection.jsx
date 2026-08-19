import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, PieChart, Activity, Bell, FileText, CheckCircle, Search } from 'lucide-react';
import { TiltCard } from '../ui/Interactions';

const DashboardPreviewSection = () => {
  return (
    <section className="py-32 bg-slate-50 dark:bg-[#0a0a0c] relative overflow-hidden transition-colors duration-500">
      {/* Background styling */}
      <div className="absolute top-0 right-0 w-full h-full bg-slate-100/50 dark:bg-[#111113]/50 transform -skew-y-3 origin-top-right -z-10 transition-colors duration-500"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-sm font-bold text-emerald-500 dark:text-agri-neon uppercase tracking-widest mb-3">Admin Console</h2>
          <h3 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Unified Dashboard Experience</h3>
          <p className="text-lg text-slate-600 dark:text-slate-400 font-light leading-relaxed">
            A powerful, intuitive interface designed for administrators to monitor regional metrics, track schemes, and analyze drone data in real-time.
          </p>
        </div>

        {/* Dashboard Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative max-w-5xl mx-auto"
        >
          <TiltCard>
            {/* Main Interface Wrapper */}
            <div className="bg-white dark:bg-[#09090b] rounded-2xl shadow-2xl dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col h-[650px] transition-colors">

              {/* Header */}
              <div className="h-16 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-6 bg-white dark:bg-[#09090b]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 dark:bg-agri-neon/10 flex items-center justify-center text-emerald-600 dark:text-agri-neon">
                    <LayoutDashboard size={18} />
                  </div>
                  <span className="font-bold text-slate-800 dark:text-white tracking-tight">Agri-Trek Admin</span>
                </div>
                
                {/* Search Bar Mock */}
                <div className="hidden md:flex items-center gap-2 bg-slate-50 dark:bg-[#111113] border border-slate-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 w-64">
                  <Search size={14} className="text-slate-400" />
                  <span className="text-sm text-slate-400 font-light">Search farmers, lands...</span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Bell size={20} className="text-slate-500 dark:text-slate-400" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-[#09090b]"></span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 p-[2px]">
                    <div className="w-full h-full rounded-full bg-white dark:bg-black border-2 border-white dark:border-[#09090b] flex items-center justify-center">
                      <span className="text-[10px] font-bold text-slate-800 dark:text-white">AD</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="flex flex-1 overflow-hidden bg-slate-50 dark:bg-[#111113]">
                {/* Sidebar */}
                <div className="w-64 border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#09090b] p-4 hidden md:flex flex-col gap-2">
                  {['Overview', 'Land Records', 'Farmers Directory', 'Scheme Analytics', 'Drone Missions'].map((item, i) => (
                    <div key={i} className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${i === 0 ? 'bg-emerald-50 dark:bg-zinc-800/80 text-emerald-600 dark:text-white border border-emerald-100 dark:border-zinc-700' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900/50 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                      {item}
                    </div>
                  ))}
                  
                  <div className="mt-auto p-4 bg-slate-50 dark:bg-zinc-900/50 rounded-xl border border-slate-100 dark:border-zinc-800">
                    <p className="text-xs font-bold text-slate-800 dark:text-white mb-1">System Status</p>
                    <div className="flex items-center gap-2 text-[10px] text-emerald-600 dark:text-agri-neon font-bold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-agri-neon animate-pulse"></span>
                      All Systems Operational
                    </div>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 p-8 overflow-y-auto">
                  <div className="flex justify-between items-end mb-8">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Regional Overview</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-light">Data updated 2 minutes ago</p>
                    </div>
                    <div className="flex gap-2">
                      <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-medium text-slate-600 dark:text-slate-300">Last 30 Days</div>
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {[
                      { label: 'Active Farmers', val: '12,450', icon: Users, col: 'text-blue-500 dark:text-blue-400', bg: 'bg-blue-500/10' },
                      { label: 'Total Acres', val: '45,200', icon: PieChart, col: 'text-purple-500 dark:text-purple-400', bg: 'bg-purple-500/10' },
                      { label: 'Pending Approvals', val: '342', icon: FileText, col: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10' },
                      { label: 'System Health', val: '99.9%', icon: Activity, col: 'text-emerald-500 dark:text-agri-neon', bg: 'bg-emerald-500/10 dark:bg-agri-neon/10' },
                    ].map((stat, i) => (
                      <div key={i} className="bg-white dark:bg-[#09090b] p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md dark:hover:border-zinc-700 transition-all">
                        <div className="flex justify-between items-start mb-4">
                          <div className={`p-2 rounded-xl ${stat.bg} ${stat.col}`}>
                            <stat.icon size={16} />
                          </div>
                          <span className="text-[10px] font-bold text-emerald-500 dark:text-agri-neon bg-emerald-500/10 dark:bg-agri-neon/10 px-2 py-1 rounded-md">+4.2%</span>
                        </div>
                        <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight block mb-1">{stat.val}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stat.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Charts Area */}
                  <div className="grid lg:grid-cols-3 gap-6">
                    <div className="col-span-2 bg-white dark:bg-[#09090b] rounded-2xl border border-slate-200 dark:border-zinc-800 p-6 shadow-sm h-72 flex flex-col relative overflow-hidden">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Crop Yield Trends</h4>
                      
                      {/* Grid Lines */}
                      <div className="absolute inset-x-6 top-16 bottom-8 flex flex-col justify-between pointer-events-none">
                        {[0, 1, 2, 3].map(i => (
                          <div key={i} className="w-full h-px bg-slate-100 dark:bg-zinc-800/50"></div>
                        ))}
                      </div>

                      <div className="flex-1 flex items-end justify-between gap-2 z-10 px-2 pb-2">
                        {[40, 60, 45, 80, 65, 90, 75].map((h, i) => (
                          <motion.div 
                            key={i} 
                            initial={{ height: 0 }}
                            whileInView={{ height: `${h}%` }}
                            transition={{ duration: 1, delay: 0.2 + (i * 0.1), ease: "easeOut" }}
                            className="w-full max-w-[40px] bg-gradient-to-t from-emerald-500 to-cyan-400 dark:from-emerald-600 dark:to-agri-neon rounded-t-md relative group cursor-pointer"
                          >
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-black text-[10px] font-bold py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                              {h}k
                            </div>
                          </motion.div>
                        ))}
                      </div>
                      <div className="flex justify-between mt-2 px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#09090b] rounded-2xl border border-slate-200 dark:border-zinc-800 p-6 shadow-sm h-72 flex flex-col">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Recent Activity</h4>
                      <div className="flex-1 space-y-5 overflow-hidden">
                        {[
                          { title: "Scheme Approved", id: "Farmer #45892", time: "2 min ago" },
                          { title: "Land Verified", id: "Plot #A-221", time: "15 min ago" },
                          { title: "Drone Scan Uploaded", id: "Sector 4-B", time: "1 hr ago" }
                        ].map((activity, i) => (
                          <div key={i} className="flex gap-4">
                            <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500 dark:bg-agri-neon shadow-[0_0_10px_rgba(16,185,129,0.5)] dark:shadow-[0_0_10px_rgba(0,255,170,0.5)]"></div>
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">{activity.title}</p>
                              <div className="flex gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                                <span>{activity.id}</span>
                                <span className="font-light">{activity.time}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>

          {/* Floating UI Elements for depth */}
          <motion.div
            animate={{ y: [-15, 15, -15] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            className="hidden lg:block absolute -right-12 top-1/4 glass-panel p-5 rounded-2xl shadow-2xl border border-slate-200 dark:border-zinc-700/50 backdrop-blur-xl z-20"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-agri-neon/10 flex items-center justify-center border border-emerald-500/20 dark:border-agri-neon/20">
                <Activity className="text-emerald-600 dark:text-agri-neon" size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Drone Scan Complete</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Sector 4-B • Optimal Health</p>
              </div>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
};

export default DashboardPreviewSection;

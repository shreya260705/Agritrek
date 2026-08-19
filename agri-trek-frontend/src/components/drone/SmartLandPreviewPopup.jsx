import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutDashboard, Image as ImageIcon, Map, Droplets, Info, TrendingUp, Layers } from 'lucide-react';
import PanoramaViewer from './PanoramaViewer';
import DroneGallery from './DroneGallery';

const SmartLandPreviewPopup = ({ isOpen, onClose, analysisData }) => {
  const [activeTab, setActiveTab] = useState('insights');

  if (!isOpen) return null;

  const tabs = [
    { id: 'insights', label: 'AI Insights', icon: LayoutDashboard },
    { id: 'panorama', label: '360° Field View', icon: Map },
    { id: 'gallery', label: 'Media Gallery', icon: ImageIcon },
  ];

  // Default to placeholder images if none provided (for demo purposes)
  const defaultPanorama = 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg'; // standard sample
  const panoramaImage = analysisData?.panorama_images?.[0] || defaultPanorama;
  
  const droneImages = analysisData?.drone_images?.length ? analysisData.drone_images : [
    'https://images.unsplash.com/photo-1589923188900-85dae523342b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1592982537447-6f296b02660a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
  ];

  const insights = analysisData?.insights || {
    vegetation_health: 'Good',
    water_efficiency: 'Optimal',
    soil_risk: 'Low',
    zones_identified: 3
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[500] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="bg-[#1b1c1e] w-full max-w-6xl h-[85vh] rounded-3xl border border-white/10 flex flex-col overflow-hidden shadow-2xl relative"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Smart Land Intelligence</h2>
              <p className="text-sm text-[#bbcabf] mt-1">AI-Assisted Field Diagnostics & Visualization</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex flex-1 overflow-hidden">
            
            {/* Sidebar Navigation */}
            <div className="w-64 border-r border-white/10 bg-[#0d0e10] p-4 flex flex-col gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 w-full p-4 rounded-xl font-semibold transition-all ${
                    activeTab === tab.id 
                      ? 'bg-primary text-secondary' 
                      : 'text-[#bbcabf] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <tab.icon size={20} />
                  {tab.label}
                </button>
              ))}

              <div className="mt-auto p-4 bg-white/5 rounded-xl border border-white/5">
                 <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-[#bbcabf]">Scan Status</span>
                    <span className="text-xs font-bold text-primary px-2 py-1 bg-primary/10 rounded-md">Completed</span>
                 </div>
                 <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full w-full"></div>
                 </div>
              </div>
            </div>

            {/* Content Panel */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#0a0a0c] relative custom-scrollbar">
              <AnimatePresence mode="wait">
                
                {/* INSIGHTS TAB */}
                {activeTab === 'insights' && (
                  <motion.div
                    key="insights"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* AI Report Summary */}
                      {analysisData?.ai_report && (
                        <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-[#1b1c1e] p-5 rounded-2xl border border-primary/30 border-t-4 border-t-primary shadow-[0_0_15px_rgba(78,222,163,0.1)] mb-2">
                          <div className="flex items-center gap-2 text-primary mb-3">
                            <Info size={20} /> <span className="font-bold text-sm uppercase tracking-wider">AI Analytical Report</span>
                          </div>
                          <p className="text-[#bbcabf] leading-relaxed text-sm">{analysisData.ai_report}</p>
                        </div>
                      )}

                      {/* Stat Cards */}
                      <div className="bg-[#1b1c1e] p-5 rounded-2xl border border-white/10 border-t-4 border-t-primary">
                        <div className="flex items-center gap-2 text-[#bbcabf] mb-2">
                          <TrendingUp size={16} /> <span className="text-xs uppercase tracking-wider font-bold">Productivity Score</span>
                        </div>
                        <div className="text-3xl font-black text-white">{analysisData?.productivity_score || 84}<span className="text-lg text-[#bbcabf] font-medium">%</span></div>
                      </div>

                      <div className="bg-[#1b1c1e] p-5 rounded-2xl border border-white/10 border-t-4 border-t-emerald-500">
                        <div className="flex items-center gap-2 text-[#bbcabf] mb-2">
                          <Info size={16} /> <span className="text-xs uppercase tracking-wider font-bold">Vegetation Health</span>
                        </div>
                        <div className="text-xl font-bold text-emerald-400">{insights.vegetation_health}</div>
                      </div>

                      <div className="bg-[#1b1c1e] p-5 rounded-2xl border border-white/10 border-t-4 border-t-blue-500">
                        <div className="flex items-center gap-2 text-[#bbcabf] mb-2">
                          <Droplets size={16} /> <span className="text-xs uppercase tracking-wider font-bold">Water Efficiency</span>
                        </div>
                        <div className="text-xl font-bold text-blue-400">{insights.water_efficiency}</div>
                      </div>

                      <div className="bg-[#1b1c1e] p-5 rounded-2xl border border-white/10 border-t-4 border-t-purple-500">
                        <div className="flex items-center gap-2 text-[#bbcabf] mb-2">
                          <Layers size={16} /> <span className="text-xs uppercase tracking-wider font-bold">Clusters Identified</span>
                        </div>
                        <div className="text-3xl font-black text-white">{insights.zones_identified}</div>
                      </div>
                    </div>

                    <div className="bg-[#1b1c1e] rounded-2xl p-6 border border-white/10">
                      <h3 className="text-lg font-bold text-white mb-4">AI Cluster Breakdown</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-[#0d0e10] rounded-xl border border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full bg-primary shadow-[0_0_10px_rgba(78,222,163,0.8)]"></div>
                            <span className="text-white font-medium">Optimal Zone</span>
                          </div>
                          <span className="text-[#bbcabf] text-sm">65% of Total Area</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-[#0d0e10] rounded-xl border border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.8)]"></div>
                            <span className="text-white font-medium">Moderate Stress Zone</span>
                          </div>
                          <span className="text-[#bbcabf] text-sm">25% of Total Area</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-[#0d0e10] rounded-xl border border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
                            <span className="text-white font-medium">Critical Risk Zone</span>
                          </div>
                          <span className="text-[#bbcabf] text-sm">10% of Total Area</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* PANORAMA TAB */}
                {activeTab === 'panorama' && (
                  <motion.div
                    key="panorama"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full w-full"
                  >
                    <PanoramaViewer imageUrl={panoramaImage} />
                  </motion.div>
                )}

                {/* GALLERY TAB */}
                {activeTab === 'gallery' && (
                  <motion.div
                    key="gallery"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-8"
                  >
                    <DroneGallery images={droneImages} title="Drone Aerial Imagery" />
                    {analysisData?.crop_images?.length > 0 && (
                      <DroneGallery images={analysisData.crop_images} title="Crop Health Highlights" />
                    )}
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SmartLandPreviewPopup;

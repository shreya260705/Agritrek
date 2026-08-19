import React, { useState } from 'react';
import { Crosshair, Map as MapIcon, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';

// Import New Components
import UploadMediaSection from '../../components/drone/UploadMediaSection';
import AIProcessingOverlay from '../../components/drone/AIProcessingOverlay';
import InteractiveGISMap from '../../components/drone/InteractiveGISMap';
import SmartLandPreviewPopup from '../../components/drone/SmartLandPreviewPopup';

const DroneMonitoringPage = () => {
  
  const [step, setStep] = useState('upload'); // 'upload', 'processing', 'analyzed'
  const [analysisData, setAnalysisData] = useState(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const handleStartAnalysis = async (files) => {
    setStep('processing');
    try {
      const formData = new FormData();
      Object.keys(files).forEach(category => {
        files[category].forEach(file => {
          formData.append(`${category}[]`, file);
        });
      });
      // Add a hardcoded land ID just for testing if none provided
      formData.append('land_id', 'demo_land_123');

      // Make real API call
      const res = await api.post('/api/drone-analysis/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const realData = res.data.data;
      const insights = res.data.insights;
      
      const mergedData = {
          ...realData,
          insights: insights,
          // Generate local URLs so the UI can immediately display the uploaded images without waiting for server sync
          drone_images: files.drone_images.length ? Array.from(files.drone_images).map(f => URL.createObjectURL(f)) : [],
          panorama_images: files.panorama_images.length ? Array.from(files.panorama_images).map(f => URL.createObjectURL(f)) : [],
          crop_images: files.crop_images.length ? Array.from(files.crop_images).map(f => URL.createObjectURL(f)) : [],
      };
      
      setAnalysisData(mergedData);
      
      // Artificial delay to let the nice processing animation run for at least a bit, if API is too fast
      setTimeout(() => {
          setStep('analyzed');
      }, 3000);

    } catch (error) {
      console.error(error);
      toast.error('Failed to process AI Analysis');
      setStep('upload');
    }
  };

  const resetAnalysis = () => {
    setStep('upload');
    setAnalysisData(null);
    setIsPopupOpen(false);
  };

  return (
    <div className="space-y-6 relative min-h-screen">
      <AIProcessingOverlay 
        isProcessing={step === 'processing'} 
        onComplete={() => {
          if (analysisData) setStep('analyzed');
        }} 
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
             <Crosshair className="text-primary" size={32} /> AI Precision Drone Mapping
          </h1>
          <p className="text-[#bbcabf] mt-1">Upload field media to generate intelligent clusters and heatmap overlays.</p>
        </div>
        
        {step === 'analyzed' && (
          <button 
            onClick={resetAnalysis}
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all"
          >
            <ArrowLeft size={20} /> New Analysis
          </button>
        )}
      </div>

      {/* Dynamic Content based on Step */}
      {step === 'upload' && (
        <UploadMediaSection onStartAnalysis={handleStartAnalysis} />
      )}

      {(step === 'analyzed' || step === 'processing') && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[700px]">
          {/* Main Map Area */}
          <div className="lg:col-span-3 bg-[#1b1c1e] border border-white/10 rounded-3xl overflow-hidden relative flex flex-col">
            <InteractiveGISMap 
              analysisData={analysisData} 
              onPolygonClick={() => setIsPopupOpen(true)} 
            />
          </div>

          {/* Telemetry & Summary Sidebar */}
          <div className="space-y-6 overflow-y-auto custom-scrollbar pr-2">
            <div className="bg-[#1b1c1e] border border-white/10 rounded-3xl p-6 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <MapIcon size={80} className="text-primary" />
               </div>
               <h3 className="text-sm font-bold text-[#bbcabf] uppercase tracking-widest mb-4 relative z-10">Land Overview</h3>
               <div className="space-y-4 relative z-10">
                  <div>
                     <p className="text-xs text-[#bbcabf]">Total Area Analyzed</p>
                     <p className="text-xl font-bold text-white">24.5 <span className="text-sm text-[#bbcabf]">Acres</span></p>
                  </div>
                  {step === 'analyzed' && (
                    <div>
                       <p className="text-xs text-[#bbcabf]">Productivity Score</p>
                       <div className="flex items-end gap-2">
                         <p className="text-3xl font-black text-primary">{analysisData?.productivity_score}%</p>
                         <span className="text-sm font-bold text-emerald-400 mb-1">+4% vs last scan</span>
                       </div>
                    </div>
                  )}
                  {step === 'analyzed' && (
                    <button 
                      onClick={() => setIsPopupOpen(true)}
                      className="w-full mt-4 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary font-bold py-3 rounded-xl transition-colors"
                    >
                      View Smart Report
                    </button>
                  )}
               </div>
            </div>

            {step === 'analyzed' && (
              <div className="bg-[#1b1c1e] border border-white/10 rounded-3xl p-6">
                 <h3 className="text-sm font-bold text-[#bbcabf] uppercase tracking-widest mb-4">Cluster Legend</h3>
                 <div className="space-y-3">
                    <div className="p-3 bg-[#0d0e10] border border-white/5 rounded-xl flex items-center gap-3">
                       <div className="w-3 h-3 rounded-full bg-primary"></div>
                       <div>
                         <p className="text-sm font-semibold text-white">Optimal Health</p>
                         <p className="text-xs text-[#bbcabf]">Dense Vegetation</p>
                       </div>
                    </div>
                    <div className="p-3 bg-[#0d0e10] border border-white/5 rounded-xl flex items-center gap-3">
                       <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                       <div>
                         <p className="text-sm font-semibold text-white">Moderate Stress</p>
                         <p className="text-xs text-[#bbcabf]">Requires Irrigation</p>
                       </div>
                    </div>
                    <div className="p-3 bg-[#0d0e10] border border-white/5 rounded-xl flex items-center gap-3">
                       <div className="w-3 h-3 rounded-full bg-red-500"></div>
                       <div>
                         <p className="text-sm font-semibold text-white">Critical Zone</p>
                         <p className="text-xs text-[#bbcabf]">Pest / Disease Risk</p>
                       </div>
                    </div>
                 </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Smart Land Preview Popup */}
      <SmartLandPreviewPopup 
        isOpen={isPopupOpen} 
        onClose={() => setIsPopupOpen(false)} 
        analysisData={analysisData}
      />

    </div>
  );
};

export default DroneMonitoringPage;


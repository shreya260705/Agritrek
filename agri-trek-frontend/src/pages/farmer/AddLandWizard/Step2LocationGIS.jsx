import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, UploadCloud, X, FileText, Image as ImageIcon, ScanLine, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import InteractiveMap from '../../../components/gis/InteractiveMap';

const Step2LocationGIS = ({ data, updateData }) => {
  const [locating, setLocating] = useState(false);
  const [gpsFailed, setGpsFailed] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');
  const [uploadPreview, setUploadPreview] = useState(data.survey_map_preview || null);
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [aiError, setAiError] = useState(null);

  const useCurrentLocation = () => {
    setLocating(true);
    setGpsFailed(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          updateData({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            polygon_coordinates: [] // clear any previous boundary so we just center
          });
          setLocating(false);
        },
        (error) => {
          console.error("Error getting location", error);
          setLocating(false);
          setGpsFailed(true);
        }
      );
    } else {
      setLocating(false);
      setGpsFailed(true);
    }
  };

  const applyManualCoordinates = () => {
    if (manualLat && manualLng) {
      updateData({
        latitude: parseFloat(manualLat),
        longitude: parseFloat(manualLng),
        polygon_coordinates: []
      });
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!data.latitude || !data.longitude) {
       setAiError("Please set your map center location first using 'Use My Location' before uploading the sketch.");
       return;
    }

    setAiError(null);
    updateData({ survey_map: file });

    // Generate preview
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadPreview(reader.result);
        updateData({ survey_map_preview: reader.result });
      };
      reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
      setUploadPreview('PDF');
      updateData({ survey_map_preview: 'PDF' });
    }

    // Process via AI
    setIsProcessingAI(true);
    
    try {
       const formData = new FormData();
       formData.append('image', file);
       formData.append('latitude', data.latitude);
       formData.append('longitude', data.longitude);

       const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/lands/detect-boundary`, formData, {
           headers: {
               'Content-Type': 'multipart/form-data',
               'Authorization': `Bearer ${localStorage.getItem('token')}`
           }
       });

       if (response.data.success) {
           const coords = response.data.data;
           updateData({
               polygon_coordinates: coords
           });
       } else {
           setAiError("AI failed to process the image. Please try a clearer map.");
       }
    } catch (error) {
       console.error("AI Detection Error:", error);
       setAiError("Connection to AI processing service failed.");
    } finally {
       setIsProcessingAI(false);
    }
  };

  const clearUpload = () => {
    setUploadPreview(null);
    setAiError(null);
    updateData({ survey_map: null, survey_map_preview: null, polygon_coordinates: [], area_acres: 0 });
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="bg-[#1b1c1e] border border-white/10 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <ScanLine className="text-primary" /> AI Boundary Detection
        </h2>
        <p className="text-sm text-[#bbcabf] mb-8">Upload your Cadastral Map or FMB sketch. Our AI will automatically detect the boundaries and generate the GIS polygon for you.</p>

        {/* Split Screen Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-white/10 pt-6">
          
          {/* LEFT PANEL: Document Upload */}
          <div className="lg:col-span-4 flex flex-col gap-4">
             <div>
                <h3 className="text-sm font-bold text-white mb-1">1. Center the Map</h3>
                <p className="text-xs text-[#bbcabf] mb-4">Click "Use My Location" first.</p>
                <button type="button" onClick={useCurrentLocation} disabled={locating} className="w-full flex justify-center items-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-sm font-bold text-white transition-all shadow-lg mb-6">
                   <Navigation size={16} className={locating ? 'animate-spin' : ''} />
                   {locating ? 'Detecting GPS...' : 'Use My Location'}
                </button>
             </div>

             <div>
                <h3 className="text-sm font-bold text-white mb-1">2. Upload Sketch</h3>
                <p className="text-xs text-[#bbcabf] mb-4">Upload sketch to trigger AI analysis.</p>
             </div>

             {!uploadPreview ? (
               <label className="flex flex-col items-center justify-center w-full h-[300px] border-2 border-dashed border-white/20 rounded-2xl bg-[#0d0e10] hover:bg-white/5 cursor-pointer transition-colors group relative overflow-hidden">
                 <div className="flex flex-col items-center justify-center pt-5 pb-6 relative z-10">
                   <div className="p-4 bg-white/5 rounded-full mb-4 group-hover:scale-110 transition-transform">
                      <UploadCloud className="w-8 h-8 text-primary" />
                   </div>
                   <p className="mb-2 text-sm text-gray-400 font-bold text-center px-4"><span className="text-white">Click to upload</span> or drag and drop</p>
                   <p className="text-xs text-gray-500">JPG, PNG, or PDF</p>
                 </div>
                 <input type="file" className="hidden" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFileUpload} />
               </label>
             ) : (
               <div className="relative w-full h-[300px] rounded-2xl border border-primary/30 bg-[#0d0e10] overflow-hidden flex flex-col shadow-[0_0_20px_rgba(16,185,129,0.15)]">
                  <div className="absolute top-2 right-2 z-20">
                     <button onClick={clearUpload} className="p-1.5 bg-red-500/80 hover:bg-red-600 text-white rounded-full transition-colors backdrop-blur">
                        <X size={16} />
                     </button>
                  </div>

                  <AnimatePresence>
                     {isProcessingAI && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 bg-[#0d0e10]/80 backdrop-blur-sm flex flex-col items-center justify-center">
                           <ScanLine size={48} className="text-primary animate-pulse mb-4" />
                           <p className="text-primary font-mono font-bold tracking-widest text-sm animate-pulse">AI DETECTING BOUNDARY...</p>
                           <p className="text-xs text-gray-400 mt-2">Processing sketch via OpenCV</p>
                        </motion.div>
                     )}
                  </AnimatePresence>

                  {uploadPreview === 'PDF' ? (
                     <div className="flex-1 flex flex-col items-center justify-center relative z-0">
                        <FileText size={64} className="text-blue-400 mb-4" />
                        <span className="text-white font-bold text-sm">PDF Document Uploaded</span>
                     </div>
                  ) : (
                     <div className="flex-1 w-full h-full p-2 relative z-0">
                        <img src={uploadPreview} alt="Survey Map Preview" className="w-full h-full object-contain rounded-xl" />
                     </div>
                  )}
                  <div className={`border-t p-3 flex items-center justify-center gap-2 ${isProcessingAI ? 'bg-primary/20 border-primary/50 text-primary' : 'bg-[#1b1c1e] border-white/10 text-white'}`}>
                     <ImageIcon size={14} />
                     <span className="text-xs font-bold">{isProcessingAI ? 'ANALYZING DOCUMENT' : 'DOCUMENT READY'}</span>
                  </div>
               </div>
             )}

             {aiError && (
                 <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-xl flex items-start gap-2 mt-2">
                     <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
                     <p className="text-xs text-red-300 font-medium">{aiError}</p>
                 </div>
             )}
          </div>

          {/* RIGHT PANEL: Interactive GIS Map */}
          <div className="lg:col-span-8 flex flex-col gap-4">
             <div className="flex justify-between items-center gap-4">
                <div>
                   <h3 className="text-sm font-bold text-white mb-1">3. Automated GIS Verification</h3>
                   <p className="text-xs text-[#bbcabf]">Map will automatically highlight your land based on AI processing.</p>
                </div>
             </div>

             {gpsFailed && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
                   <p className="text-xs text-red-400 font-bold mb-3">GPS Permission Denied. Please enter center coordinates manually.</p>
                   <div className="flex gap-3 items-end">
                      <div className="flex-1">
                        <label className="block text-[10px] uppercase font-bold text-[#bbcabf] mb-1">Latitude</label>
                        <input type="number" step="0.000001" value={manualLat} onChange={(e) => setManualLat(e.target.value)} className="w-full bg-[#0d0e10] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="e.g. 20.5937" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-[10px] uppercase font-bold text-[#bbcabf] mb-1">Longitude</label>
                        <input type="number" step="0.000001" value={manualLng} onChange={(e) => setManualLng(e.target.value)} className="w-full bg-[#0d0e10] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="e.g. 78.9629" />
                      </div>
                      <button type="button" onClick={applyManualCoordinates} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all">Go</button>
                   </div>
                </motion.div>
             )}

             <div className={`relative rounded-2xl overflow-hidden shadow-xl border h-[500px] transition-all duration-500 ${data.polygon_coordinates && data.polygon_coordinates.length > 0 ? 'border-primary/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]' : 'border-gray-800'}`}>
                <InteractiveMap 
                  initialCoordinates={data.polygon_coordinates || []}
                  centerCoord={data.latitude && data.longitude ? {lat: data.latitude, lng: data.longitude} : null}
                  height="500px" 
                  landData={data}
                />
                
                {isProcessingAI && (
                    <div className="absolute inset-0 z-[400] pointer-events-none flex items-center justify-center">
                        <div className="w-full h-full bg-primary/5 backdrop-blur-[1px] absolute"></div>
                        <div className="bg-[#0d0e10]/90 border border-primary/30 px-6 py-4 rounded-2xl flex flex-col items-center relative z-10 shadow-2xl">
                            <ScanLine size={40} className="text-primary animate-pulse mb-3" />
                            <h3 className="text-white font-bold text-lg mb-1">Mapping Plot Coordinates</h3>
                            <p className="text-[#bbcabf] text-sm">Translating sketch edges to GIS polygon...</p>
                        </div>
                    </div>
                )}
             </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
};

export default Step2LocationGIS;

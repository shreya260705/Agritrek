import React, { useState } from 'react';
import { UploadCloud, Image as ImageIcon, Camera, Droplets, X, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UploadMediaSection = ({ onStartAnalysis }) => {
  const [files, setFiles] = useState({
    drone_images: [],
    panorama_images: [],
    crop_images: [],
    irrigation_images: [],
  });

  const categories = [
    { id: 'drone_images', label: 'Aerial Drone Shots', icon: Navigation, desc: 'Top-down orthomosaic images' },
    { id: 'panorama_images', label: '360° Panoramas', icon: ImageIcon, desc: 'Wide farm inspection images' },
    { id: 'crop_images', label: 'Crop Health Photos', icon: Camera, desc: 'Vegetation & stress images' },
    { id: 'irrigation_images', label: 'Irrigation Media', icon: Droplets, desc: 'Canals & sprinkler photos' },
  ];

  const handleFileChange = (e, categoryId) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles((prev) => ({
        ...prev,
        [categoryId]: [...prev[categoryId], ...newFiles],
      }));
    }
  };

  const removeFile = (categoryId, index) => {
    setFiles((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId].filter((_, i) => i !== index),
    }));
  };

  const isReady = Object.values(files).some((arr) => arr.length > 0);

  const handleStart = () => {
    if (isReady) {
      onStartAnalysis(files);
    }
  };

  return (
    <div className="bg-[#1b1c1e] border border-white/10 rounded-3xl p-6 lg:p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Upload Field Intelligence Media</h2>
        <p className="text-[#bbcabf]">Provide aerial shots and farm images to begin AI clustering analysis.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {categories.map((category) => (
          <div key={category.id} className="bg-[#0d0e10] border border-white/5 rounded-2xl p-5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary/50 group-hover:bg-primary transition-colors"></div>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/5 rounded-xl text-primary">
                  <category.icon size={24} />
                </div>
                <div>
                  <h3 className="text-white font-semibold">{category.label}</h3>
                  <p className="text-xs text-[#bbcabf]">{category.desc}</p>
                </div>
              </div>
            </div>

            <label className="block w-full border-2 border-dashed border-white/10 hover:border-primary/50 rounded-xl p-4 text-center cursor-pointer transition-colors relative">
              <input 
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                onChange={(e) => handleFileChange(e, category.id)}
              />
              <UploadCloud className="mx-auto text-[#bbcabf] mb-2" size={20} />
              <span className="text-sm text-[#bbcabf]">Click to upload files</span>
            </label>

            {/* Preview Thumbnails */}
            <AnimatePresence>
              {files[category.id].length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 flex gap-2 overflow-x-auto pb-2 custom-scrollbar"
                >
                  {files[category.id].map((file, i) => (
                    <div key={i} className="relative flex-shrink-0 group/img">
                      <img 
                        src={URL.createObjectURL(file)} 
                        alt="preview" 
                        className="w-16 h-16 object-cover rounded-lg border border-white/10"
                      />
                      <button 
                        onClick={() => removeFile(category.id, i)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover/img:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button 
          onClick={handleStart}
          disabled={!isReady}
          className={`px-8 py-4 rounded-full font-bold text-lg flex items-center gap-3 transition-all ${
            isReady 
              ? 'bg-primary text-secondary hover:scale-105 hover:shadow-[0_0_30px_rgba(78,222,163,0.3)]' 
              : 'bg-white/5 text-[#bbcabf] cursor-not-allowed'
          }`}
        >
          Begin AI Analysis <Navigation size={20} />
        </button>
      </div>
    </div>
  );
};

export default UploadMediaSection;

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Save, CheckCircle2, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../../services/api';

import Step1BasicInfo from './Step1BasicInfo';
import Step2LocationGIS from './Step2LocationGIS';
import Step6Documents from './Step6Documents';
import Step8Review from './Step8Review';

const steps = [
  { id: 1, title: "Basic Info" },
  { id: 2, title: "Location & GIS" },
  { id: 3, title: "Documents" },
  { id: 4, title: "Review" }
];

const AddLandWizard = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Master State
  const [formData, setFormData] = useState({
    title: '',
    area_acres: '',
    ownership_type: '',
    land_category: '',
    state: '',
    district: '',
    village: '',
    latitude: '',
    longitude: '',
    polygon_coordinates: [],
    description: '',
    soil_type: '',
    soil_ph: '',
    soil_moisture: '',
    soil_fertility: '',
    soil_color: '',
    current_crop: '',
    previous_crop: '',
    crop_season: '',
    farming_type: '',
    expected_yield: '',
    irrigation_type: '',
    water_source: '',
    irrigation_frequency: '',
    water_availability: '',
    farm_images: [],
    panorama_images: [],
    drone_images: [],
    irrigation_images: [],
    scan_notes: '',
    documents: []
  });

  const updateData = (newData) => {
    setFormData(prev => ({ ...prev, ...newData }));
  };

  const nextStep = () => {
    // Basic validation before moving forward
    if (currentStep === 1) {
       if (!formData.title || !formData.area_acres || !formData.ownership_type || !formData.land_category || !formData.state || !formData.district || !formData.village) {
          toast.error("Please fill all required basic information fields including location details");
          return;
       }
    }
    
    if (currentStep < steps.length) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // In a real scenario, we'd handle formData.documents via FormData for file uploads.
      // For now, we simulate the submission of the JSON payload.
      const payload = {
        ...formData,
        area_acres: parseFloat(formData.area_acres) || 0,
        latitude: parseFloat(formData.latitude) || 20.5937,
        longitude: parseFloat(formData.longitude) || 78.9629,
        // Exclude actual file objects from JSON payload for now to prevent serialization errors
        documents: [] 
      };

      const response = await api.post('/api/lands', payload);
      
      if (response.data.success) {
        toast.success(
           <div className="flex items-center gap-2">
              <CheckCircle2 className="text-white" />
              <div>
                 <p className="font-bold">Land Registered & Analyzed!</p>
                 <p className="text-xs">Precision mapping data saved.</p>
              </div>
           </div>,
           { theme: "dark", style: { backgroundColor: '#10b981', color: '#fff' } }
        );
        navigate('/dashboard/land');
      }
    } catch (error) {
      toast.error('Failed to register land. Please check your data.');
    } finally {
      setLoading(false);
    }
  };

  // Render current step component
  const renderStep = () => {
    switch (currentStep) {
      case 1: return <Step1BasicInfo data={formData} updateData={updateData} />;
      case 2: return <Step2LocationGIS data={formData} updateData={updateData} />;
      case 3: return <Step6Documents data={formData} updateData={updateData} />;
      case 4: return <Step8Review data={formData} />;
      default: return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
           Register New Land <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20 uppercase tracking-widest mt-1">Smart Analytics</span>
        </h1>
        <p className="text-gray-500 dark:text-[#bbcabf] mt-1">Initialize precision clustering, upload aerial data, and calculate scheme eligibility.</p>
      </div>

      {/* Progress Indicator */}
      <div className="bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 overflow-hidden relative shadow-sm">
         <div className="absolute top-0 left-0 h-1 bg-gray-200 dark:bg-white/5 w-full">
            <motion.div 
               className="h-full bg-primary" 
               initial={{ width: 0 }}
               animate={{ width: `${(currentStep / steps.length) * 100}%` }}
               transition={{ duration: 0.5, ease: "easeInOut" }}
            />
         </div>
         <div className="flex justify-between items-center relative z-10 overflow-x-auto pb-2 scrollbar-hide">
            {steps.map((step) => (
               <div key={step.id} className="flex flex-col items-center gap-2 min-w-[80px]">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500
                     ${currentStep === step.id ? 'bg-primary text-white dark:text-[#003824] shadow-[0_0_15px_rgba(78,222,163,0.5)]' 
                     : currentStep > step.id ? 'bg-primary/20 text-primary border border-primary/30' 
                     : 'bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 text-gray-400 dark:text-white/30'}`}
                  >
                     {currentStep > step.id ? <CheckCircle2 size={16} /> : step.id}
                  </div>
                  <span className={`text-xs font-semibold whitespace-nowrap transition-colors duration-500
                     ${currentStep === step.id ? 'text-gray-900 dark:text-white' : currentStep > step.id ? 'text-primary' : 'text-gray-400 dark:text-white/30'}`}
                  >
                     {step.title}
                  </span>
               </div>
            ))}
         </div>
      </div>

      {/* Step Content */}
      <div className="min-h-[400px]">
         <AnimatePresence mode="wait">
            {renderStep()}
         </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-white/10">
         <button 
            onClick={prevStep} 
            disabled={currentStep === 1 || loading}
            className="px-6 py-3 bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-xl font-bold flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
         >
            <ChevronLeft size={20} /> Back
         </button>
         
         {currentStep < steps.length ? (
            <button 
               onClick={nextStep}
               className="px-8 py-3 bg-primary hover:bg-[#3ecb90] text-[#003824] rounded-xl font-bold flex items-center gap-2 shadow-[0_0_15px_rgba(78,222,163,0.3)] transition-all"
            >
               Next Step <ChevronRight size={20} />
            </button>
         ) : (
            <button 
               onClick={handleSubmit}
               disabled={loading}
               className="px-8 py-3 bg-primary hover:bg-[#3ecb90] text-[#003824] rounded-xl font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(78,222,163,0.5)] transition-all disabled:opacity-50"
            >
               {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
               {loading ? 'Processing Intelligence...' : 'Finalize & Submit Registration'}
            </button>
         )}
      </div>
    </div>
  );
};

export default AddLandWizard;

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Map, Sprout, CloudRain, ShieldCheck, FileText } from 'lucide-react';

const Step8Review = ({ data }) => {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="bg-[#1b1c1e] border border-white/10 rounded-2xl p-6">
        <div className="text-center mb-8">
           <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/30">
              <CheckCircle className="text-primary" size={32} />
           </div>
           <h2 className="text-2xl font-black text-white">Review Registration Data</h2>
           <p className="text-[#bbcabf] mt-1">Please verify all intelligence data before final submission to the Agri-Trek network.</p>
        </div>

        <div className="space-y-4">
           {/* Basic & Location */}
           <div className="bg-[#0d0e10] border border-white/10 rounded-xl p-5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              <div className="flex items-start gap-4">
                 <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center shrink-0">
                    <Map className="text-primary" size={20} />
                 </div>
                 <div>
                    <h3 className="text-white font-bold text-lg">{data.title || 'Unnamed Land'}</h3>
                    <p className="text-sm text-[#bbcabf]">{data.village}, {data.district}, {data.state}</p>
                 </div>
              </div>
              <div className="text-right">
                 <p className="text-sm text-[#bbcabf]">Total Area</p>
                 <p className="text-white font-bold">{data.area_acres || '0'} Acres</p>
                 <p className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20 inline-block mt-1">{data.ownership_type || 'Unknown'}</p>
              </div>
           </div>

           {/* AI & Docs summary */}
           <div className="bg-[#0d0e10] border border-white/10 rounded-xl p-5 flex flex-col md:flex-row gap-4 justify-between">
              <div className="flex items-center gap-3">
                 <Sprout className="text-primary" size={20} />
                 <div>
                    <h4 className="text-white font-bold text-sm">AI Insights Linked</h4>
                    <p className="text-xs text-[#bbcabf]">GIS-based intelligence will generate upon approval</p>
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <FileText className="text-primary" size={20} />
                 <div>
                    <h4 className="text-white font-bold text-sm">Documents Uploaded</h4>
                    <p className="text-xs text-[#bbcabf]">{(data.documents || []).length} Files ready for verification</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Step8Review;

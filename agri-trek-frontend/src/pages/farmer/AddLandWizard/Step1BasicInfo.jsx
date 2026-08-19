import React from 'react';
import { motion } from 'framer-motion';

const Step1BasicInfo = ({ data, updateData }) => {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Basic Land Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Land Title / Nickname *</label>
            <input type="text" value={data.title || ''} onChange={(e) => updateData({ title: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="e.g. North Plot, Mango Orchard" required />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Total Land Area (Acres) *</label>
            <input type="number" step="0.01" value={data.area_acres || ''} onChange={(e) => updateData({ area_acres: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="e.g. 15.5" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Ownership Type *</label>
            <select value={data.ownership_type || ''} onChange={(e) => updateData({ ownership_type: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" required>
              <option value="">Select Ownership</option>
              <option value="Owned">Owned</option>
              <option value="Leased">Leased</option>
              <option value="Shared">Shared</option>
              <option value="Government Allocated">Government Allocated</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Land Category *</label>
            <select value={data.land_category || ''} onChange={(e) => updateData({ land_category: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" required>
              <option value="">Select Category</option>
              <option value="Agricultural">Agricultural</option>
              <option value="Orchard">Orchard</option>
              <option value="Dairy">Dairy</option>
              <option value="Plantation">Plantation</option>
              <option value="Mixed Farming">Mixed Farming</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">State *</label>
            <input type="text" value={data.state || ''} onChange={(e) => updateData({ state: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="e.g. Maharashtra" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">District *</label>
            <input type="text" value={data.district || ''} onChange={(e) => updateData({ district: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="e.g. Pune" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Village / Sub-district *</label>
            <input type="text" value={data.village || ''} onChange={(e) => updateData({ village: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="e.g. Haveli" required />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Soil Type *</label>
            <select value={data.soil_type || ''} onChange={(e) => updateData({ soil_type: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" required>
              <option value="">Select Soil Type</option>
              <option value="Alluvial">Alluvial</option>
              <option value="Black">Black</option>
              <option value="Red">Red</option>
              <option value="Laterite">Laterite</option>
              <option value="Arid">Arid</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Current Crop *</label>
            <input type="text" value={data.current_crop || ''} onChange={(e) => updateData({ current_crop: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="e.g. Wheat, Rice, Cotton" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Water Availability *</label>
            <select value={data.water_availability || ''} onChange={(e) => updateData({ water_availability: e.target.value })} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" required>
              <option value="">Select Water Availability</option>
              <option value="High">High (Abundant year-round)</option>
              <option value="Medium">Medium (Seasonal dependency)</option>
              <option value="Low">Low (Scarcity issues)</option>
            </select>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-500 dark:text-[#bbcabf] mb-2">Land Description</label>
            <textarea value={data.description || ''} onChange={(e) => updateData({ description: e.target.value })} rows={3} className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="Additional details about this land..."></textarea>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Step1BasicInfo;

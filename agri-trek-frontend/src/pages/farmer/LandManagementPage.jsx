import React, { useState, useEffect } from 'react';
import { Plus, Search, MapPin, Filter, Loader2, AlertCircle, FileUp, X, FileText, UploadCloud } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';

const DocumentUploadModal = ({ isOpen, onClose, land, onSubmit }) => {
  const [file, setFile] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !land) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select a file to upload");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('remarks', remarks);
      // Dummy request ID for now since we're simulating the flow
      formData.append('request_id', 'REQ-' + Date.now());

      const res = await api.post(`/api/lands/${land._id}/upload-requested-document`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        toast.success("Document uploaded successfully");
        onSubmit();
      }
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-md overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-white/10 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Upload Requested Document</h3>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:text-[#bbcabf] dark:hover:text-white"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 rounded-xl p-3 mb-4">
              <p className="text-sm text-orange-800 dark:text-orange-400 font-medium">Admin Message:</p>
              <p className="text-sm text-orange-700 dark:text-orange-300">{land.admin_remarks || 'Please provide clear ownership proofs.'}</p>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-[#bbcabf] mb-2">Select File</label>
              <input type="file" onChange={(e) => setFile(e.target.files[0])} className="w-full text-sm text-slate-500 dark:text-[#bbcabf] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-[#bbcabf] mb-2">Your Remarks (Optional)</label>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0d0e10] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-primary" rows="3"></textarea>
            </div>
            <div className="pt-4 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 dark:text-[#bbcabf] hover:text-slate-900 dark:hover:text-white font-semibold">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-primary hover:bg-[#3ecb90] text-[#003824] rounded-xl font-bold flex items-center gap-2 disabled:opacity-50">
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <FileUp size={18} />}
                Upload
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const GISMapModal = ({ isOpen, onClose, land }) => {
  if (!isOpen || !land) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col shadow-2xl">
          
          <div className="p-4 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-slate-50 dark:bg-[#0d0e10]">
            <div>
               <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                 <MapPin className="text-primary" /> {land.title} - GIS View
               </h3>
               <p className="text-sm text-slate-500 dark:text-[#bbcabf] font-mono">{land.latitude || '20.5937'}° N, {land.longitude || '78.9629'}° E</p>
            </div>
            <button onClick={onClose} className="p-2 bg-slate-200 dark:bg-white/10 rounded-full text-slate-600 hover:text-slate-900 dark:text-[#bbcabf] dark:hover:text-white transition-colors"><X size={20} /></button>
          </div>

          <div className="p-6">
            <div className="h-64 md:h-96 w-full rounded-xl bg-slate-900 relative overflow-hidden border border-slate-700 shadow-inner">
               <div className="absolute inset-0 opacity-40 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 3, 3], opacity: [0.8, 0, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeOut" }}
                    className="w-32 h-32 border border-primary rounded-full absolute"
                  />
                  <div className="w-4 h-4 bg-primary rounded-full absolute shadow-[0_0_15px_#4edea3]"></div>
               </div>
               
               <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                 <motion.polygon 
                   initial={{ pathLength: 0, opacity: 0 }}
                   animate={{ pathLength: 1, opacity: 1 }}
                   transition={{ duration: 2, ease: "easeInOut" }}
                   points="100,50 300,80 350,200 150,250" 
                   className="fill-primary/20 stroke-primary stroke-2"
                   style={{ transform: 'translate(20%, 10%) scale(1.5)' }}
                 />
               </svg>

               <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <span className="text-white text-xs font-mono">Live GIS Tracking Active</span>
               </div>
               
               <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md p-3 rounded-lg border border-white/10 text-white text-xs text-right">
                  <p className="font-bold">{land.village}, {land.district}</p>
                  <p className="text-white/70">{land.area_acres} Acres</p>
               </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const LandDetailsModal = ({ isOpen, onClose, land, fetchLands }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(land || {});
  const [isSaving, setIsSaving] = useState(false);
  
  // Upload States
  const [uploadFile, setUploadFile] = useState([]);
  const [uploadRemarks, setUploadRemarks] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
     setEditForm(land || {});
     setIsEditing(false);
     setUploadFile([]);
     setUploadRemarks('');
  }, [land, isOpen]);

  if (!isOpen || !land) return null;

  const handleSave = async () => {
     setIsSaving(true);
     try {
        const response = await api.put(`/api/lands/${land._id || land.id}`, {
           area_acres: editForm.area_acres,
           current_crop: editForm.current_crop,
           soil_type: editForm.soil_type,
           water_availability: editForm.water_availability
        });
        if (response.data.success) {
           toast.success("Land details updated successfully!");
           setIsEditing(false);
           fetchLands();
        }
     } catch (err) {
        toast.error("Failed to update land details.");
     } finally {
        setIsSaving(false);
     }
  };

  const handleUpload = async (e) => {
     e.preventDefault();
     if (!uploadFile || uploadFile.length === 0) {
        toast.error('Please select a file to upload.');
        return;
     }
     setIsUploading(true);
     const formData = new FormData();
     Array.from(uploadFile).forEach(file => {
         formData.append('documents[]', file);
     });
     formData.append('remarks', uploadRemarks);

     try {
        const response = await api.post(`/api/lands/${land._id || land.id}/documents`, formData, {
           headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (response.data.success) {
           toast.success('Document uploaded successfully!');
           setUploadFile([]);
           setUploadRemarks('');
           if (fetchLands) fetchLands();
        }
     } catch (err) {
        toast.error('Failed to upload document.');
     } finally {
        setIsUploading(false);
     }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-[#1b1c1e] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col shadow-2xl">
          
          <div className="p-4 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-slate-50 dark:bg-[#0d0e10]">
            <div>
               <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                 <FileText className="text-primary" /> {land.title} - Details
               </h3>
               <p className="text-sm text-slate-500 dark:text-[#bbcabf] font-mono">Reg ID: {land._id || land.id}</p>
            </div>
            <button onClick={onClose} className="p-2 bg-slate-200 dark:bg-white/10 rounded-full text-slate-600 hover:text-slate-900 dark:text-[#bbcabf] dark:hover:text-white transition-colors"><X size={20} /></button>
          </div>

          <div className="overflow-y-auto p-6 space-y-6">
            
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-4">
               <h4 className="font-bold text-slate-900 dark:text-white">Geographical & Crop Data</h4>
               {!isEditing ? (
                  <button onClick={() => setIsEditing(true)} className="px-4 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-bold transition-colors">
                     Edit Details
                  </button>
               ) : (
                  <div className="flex gap-2">
                     <button onClick={() => setIsEditing(false)} className="px-4 py-1.5 bg-slate-200 dark:bg-white/10 hover:bg-slate-300 text-slate-700 dark:text-white rounded-lg text-sm font-bold transition-colors">
                        Cancel
                     </button>
                     <button onClick={handleSave} disabled={isSaving} className="px-4 py-1.5 bg-primary hover:bg-[#3ecb90] text-[#003824] rounded-lg text-sm font-bold flex items-center gap-2 disabled:opacity-50">
                        {isSaving ? <Loader2 size={14} className="animate-spin" /> : null} Save
                     </button>
                  </div>
               )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 block">Total Area (Acres)</label>
                  {isEditing ? (
                     <input type="number" step="0.01" value={editForm.area_acres} onChange={e => setEditForm({...editForm, area_acres: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d0e10] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-primary" />
                  ) : (
                     <p className="font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-white/5 p-3 rounded-lg border border-slate-100 dark:border-white/5">{land.area_acres}</p>
                  )}
               </div>
               <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 block">Crop Type</label>
                  {isEditing ? (
                     <input type="text" value={editForm.current_crop || ''} onChange={e => setEditForm({...editForm, current_crop: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d0e10] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-primary" />
                  ) : (
                     <p className="font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-white/5 p-3 rounded-lg border border-slate-100 dark:border-white/5">{land.current_crop || 'N/A'}</p>
                  )}
               </div>
               <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 block">Soil Type</label>
                  {isEditing ? (
                     <input type="text" value={editForm.soil_type || ''} onChange={e => setEditForm({...editForm, soil_type: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d0e10] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-primary" />
                  ) : (
                     <p className="font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-white/5 p-3 rounded-lg border border-slate-100 dark:border-white/5">{land.soil_type || 'Unknown'}</p>
                  )}
               </div>
               <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 block">Water Availability</label>
                  {isEditing ? (
                     <select value={editForm.water_availability || ''} onChange={e => setEditForm({...editForm, water_availability: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d0e10] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-primary">
                       <option value="High">High</option>
                       <option value="Medium">Medium</option>
                       <option value="Low">Low</option>
                     </select>
                  ) : (
                     <p className="font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-white/5 p-3 rounded-lg border border-slate-100 dark:border-white/5">{land.water_availability || 'Medium'}</p>
                  )}
               </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
               <h4 className="font-bold text-slate-900 dark:text-white">Uploaded Documents</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {land.documents && land.documents.length > 0 ? (
                    land.documents.map((doc, idx) => (
                      <a key={idx} href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/storage/${doc.path}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-[#0d0e10] border border-slate-200 dark:border-white/10 rounded-xl hover:border-primary/50 transition-colors group">
                         <div className="bg-primary/10 p-2 rounded-lg text-primary">
                            <FileText size={20} />
                         </div>
                         <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-primary transition-colors">{doc.name || 'Document'}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">PDF / Image</p>
                         </div>
                      </a>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400 col-span-2">No documents have been uploaded for this land.</p>
                  )}
               </div>
            </div>

            {land.status === 'under_verification' && (
               <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10 bg-orange-50/50 dark:bg-orange-900/10 p-4 rounded-xl border border-orange-100 dark:border-orange-900/30">
                  <h4 className="font-bold text-orange-900 dark:text-orange-400 flex items-center gap-2">
                     <FileText size={18} /> Admin Requested Documents
                  </h4>
                  <p className="text-sm text-orange-800 dark:text-orange-300">
                     Please upload the documents requested by the admin for further verification.
                  </p>
                  <form onSubmit={handleUpload} className="space-y-3 mt-3">
                     <div>
                        <input 
                           type="file" 
                           multiple
                           onChange={e => setUploadFile(e.target.files)}
                           className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200 dark:file:bg-orange-500/20 dark:file:text-orange-400 cursor-pointer"
                        />
                     </div>
                     <div>
                        <input 
                           type="text" 
                           placeholder="Document Name / Remarks"
                           value={uploadRemarks}
                           onChange={e => setUploadRemarks(e.target.value)}
                           className="w-full bg-white dark:bg-[#0d0e10] border border-orange-200 dark:border-orange-500/30 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 text-sm"
                        />
                     </div>
                     <button 
                        type="submit" 
                        disabled={isUploading || uploadFile.length === 0}
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold w-full disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                     >
                        {isUploading ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                        Upload Document
                     </button>
                  </form>
               </div>
            )}

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
               <h4 className="font-bold text-slate-900 dark:text-white">Verification Status</h4>
               <div className={`p-4 rounded-xl border ${land.status === 'approved' ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20' : land.status === 'rejected' ? 'bg-red-50 border-red-200 dark:bg-red-500/10 dark:border-red-500/20' : 'bg-orange-50 border-orange-200 dark:bg-orange-500/10 dark:border-orange-500/20'}`}>
                  <p className={`text-sm font-bold uppercase tracking-wider mb-2 ${land.status === 'approved' ? 'text-emerald-600 dark:text-emerald-400' : land.status === 'rejected' ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'}`}>
                    Status: {land.status?.replace('_', ' ')}
                  </p>
                  {land.admin_remarks ? (
                     <p className="text-sm text-slate-700 dark:text-white/80">{land.admin_remarks}</p>
                  ) : (
                     <p className="text-sm text-slate-700 dark:text-white/80">
                        {land.status === 'approved' ? 'Your land has been fully verified by the department. You are eligible to apply for schemes.' : 'Your land registration is currently under review by the nodal officer.'}
                     </p>
                  )}
               </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const LandManagementPage = () => {
  const navigate = useNavigate();
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [gisModalOpen, setGisModalOpen] = useState(false);
  const [selectedLand, setSelectedLand] = useState(null);
  
  const fetchLands = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/lands');
      if (response.data.success) {
        setLands(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching lands:', error);
      toast.error('Failed to load your land records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedLand && lands.length > 0) {
      const updated = lands.find(l => (l._id || l.id) === (selectedLand._id || selectedLand.id));
      if (updated) setSelectedLand(updated);
    }
  }, [lands]);

  useEffect(() => {
    fetchLands();
  }, []);

  const openUploadModal = (land) => {
    setSelectedLand(land);
    setUploadModalOpen(true);
  };

  const openDetailsModal = (land) => {
    setSelectedLand(land);
    setDetailsModalOpen(true);
  };

  const openGisModal = (land) => {
    setSelectedLand(land);
    setGisModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Land Management</h1>
          <p className="text-gray-500 dark:text-[#bbcabf] mt-1">Manage your registered lands, view GIS boundaries, and track verification status.</p>
        </div>
        <button 
          onClick={() => navigate('/dashboard/land/add')}
          className="bg-primary hover:bg-[#3ecb90] text-[#003824] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(78,222,163,0.3)] hover:shadow-[0_0_25px_rgba(78,222,163,0.5)]"
        >
          <Plus size={20} />
          Register New Land
        </button>
      </div>

      <div className="bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center">
         <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#bbcabf]" size={20} />
            <input 
              type="text" 
              placeholder="Search lands by name or location..." 
              className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors"
            />
         </div>
         <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl text-gray-600 dark:text-[#bbcabf] hover:text-gray-900 dark:hover:text-white transition-colors">
            <Filter size={18} /> Filters
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 flex justify-center items-center">
             <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : lands.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 dark:text-[#bbcabf] bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-2xl">
             <p className="text-lg">No lands registered yet.</p>
             <button onClick={() => navigate('/dashboard/land/add')} className="mt-4 text-primary font-bold hover:underline">Register your first land</button>
          </div>
        ) : (
          lands.map((land, index) => (
            <motion.div 
              key={land._id || land.id || index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-primary/30 transition-all group shadow-sm"
            >
               <div className="h-32 bg-gray-100 dark:bg-[#0d0e10] relative flex items-center justify-center overflow-hidden group">
                  {land.latitude && land.longitude ? (
                     <>
                        <iframe 
                          title="map"
                          className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                          src={`https://maps.google.com/maps?q=${land.latitude},${land.longitude}&z=14&output=embed`}
                          frameBorder="0"
                        />
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                        <MapPin className="text-primary absolute shadow-lg group-hover:scale-125 transition-transform drop-shadow-md" size={32} />
                     </>
                  ) : (
                     <>
                        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
                        <MapPin className="text-primary opacity-50 group-hover:scale-125 transition-transform" size={40} />
                     </>
                  )}
               </div>
               <div className="p-5">
                 <div className="flex justify-between items-start mb-3">
                   <h3 className="text-xl font-bold text-slate-900 dark:text-white">{land.title}</h3>
                   <span className={`px-2.5 py-1 text-xs font-bold rounded-md capitalize 
                      ${land.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30' : 
                        land.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 border border-red-200 dark:border-red-500/30' :
                        'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-500/30'}`}>
                     {land.status?.replace('_', ' ')}
                   </span>
                 </div>
                 
                 {land.status === 'rejected' && land.admin_remarks && (
                    <div className="mb-3 flex items-start gap-2 text-xs bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 p-2 rounded-lg">
                       <AlertCircle size={14} className="text-red-500 mt-0.5 shrink-0" />
                       <span className="text-red-700 dark:text-red-300 font-medium">Rejection Reason: {land.admin_remarks}</span>
                    </div>
                 )}
                 {land.status === 'under_verification' && land.admin_remarks && (
                    <div className="mb-3 flex items-start gap-2 text-xs bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 p-2 rounded-lg">
                       <AlertCircle size={14} className="text-orange-500 mt-0.5 shrink-0" />
                       <span className="text-orange-700 dark:text-orange-300 font-medium">Doc Request: {land.admin_remarks}</span>
                    </div>
                 )}
                 <div className="space-y-2 text-sm text-gray-500 dark:text-[#bbcabf]">
                    <div className="flex justify-between">
                      <span>Area:</span>
                      <span className="text-gray-900 dark:text-white font-medium">{land.area_acres} Acres</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Crop Type:</span>
                      <span className="text-gray-900 dark:text-white font-medium">{land.current_crop || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Location:</span>
                      <span className="text-gray-900 dark:text-white font-medium">{land.village}, {land.district}</span>
                    </div>
                 </div>
                 
                 <div className="mt-5 flex flex-col gap-3">
                    <div className="flex gap-3">
                       <button onClick={() => openDetailsModal(land)} className="flex-1 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white py-2 rounded-xl font-semibold transition-colors text-sm">
                         View Details
                       </button>
                       <button onClick={() => openGisModal(land)} className="flex-1 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 py-2 rounded-xl font-semibold transition-colors text-sm">
                         GIS Map
                       </button>
                    </div>
                    {land.status === 'under_verification' && land.admin_remarks && (
                       <button onClick={() => openUploadModal(land)} className="w-full bg-orange-100 hover:bg-orange-200 dark:bg-orange-500/20 dark:hover:bg-orange-500/30 text-orange-700 dark:text-orange-400 py-2 rounded-xl font-semibold transition-colors text-sm flex items-center justify-center gap-2">
                         <FileUp size={16} /> Upload Requested Docs
                       </button>
                    )}
                 </div>
               </div>
            </motion.div>
          ))
        )}
      </div>
      
      {uploadModalOpen && (
        <DocumentUploadModal 
           isOpen={uploadModalOpen} 
           onClose={() => setUploadModalOpen(false)} 
           land={selectedLand}
           onSubmit={() => {
             setUploadModalOpen(false);
             fetchLands();
           }}
        />
      )}

      {detailsModalOpen && (
        <LandDetailsModal 
           isOpen={detailsModalOpen}
           onClose={() => setDetailsModalOpen(false)}
           land={selectedLand}
           fetchLands={fetchLands}
        />
      )}

      {gisModalOpen && (
        <GISMapModal 
           isOpen={gisModalOpen}
           onClose={() => setGisModalOpen(false)}
           land={selectedLand}
        />
      )}
    </div>
  );
};

export default LandManagementPage;

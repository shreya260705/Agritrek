import React, { useState, useEffect } from 'react';
import { Search, Filter, FileText, CheckCircle, ChevronRight, Loader2, ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';

const SchemesPage = () => {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState([]);
  const [recommendedSchemes, setRecommendedSchemes] = useState([]);
  const [lands, setLands] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLandId, setSelectedLandId] = useState('');
  const [documents, setDocuments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  useEffect(() => {
    const fetchSchemes = async () => {
      try {
        const [schemesRes, recommendedRes, landsRes, appsRes] = await Promise.all([
          api.get('/api/schemes'),
          api.get('/api/schemes/recommended'),
          api.get('/api/lands'),
          api.get('/api/farmer/applications')
        ]);
        
        let activeApps = [];
        if (appsRes.data && appsRes.data.success) {
           // We keep all applications except 'rejected' as active applications
           activeApps = appsRes.data.data.filter(app => app.status !== 'rejected');
           setApplications(activeApps);
        }

        if (landsRes.data && landsRes.data.success) {
           setLands(landsRes.data.data);
        }
        
        if (schemesRes.data.success) {
           setSchemes(schemesRes.data.data);
        }

        if (recommendedRes.data.success) {
           // We will ALWAYS display the recommendations the backend gives us.
           // If the user has applied to them, they will simply show as "Track Status".
           setRecommendedSchemes(recommendedRes.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch schemes data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSchemes();
  }, []);

  const getActiveApplicationForScheme = (schemeId) => {
      if (!schemeId) return null;
      const targetIdStr = typeof schemeId === 'object' && schemeId.$oid ? schemeId.$oid : String(schemeId);
      
      return applications.find(app => {
          const id = app.scheme_id || (app.scheme && app.scheme._id);
          const appIdStr = typeof id === 'object' && id.$oid ? id.$oid : String(id);
          return appIdStr === targetIdStr;
      });
  };

  const hasApprovedLand = lands.some(l => l.status === 'approved');
  const approvedLands = lands.filter(l => l.status === 'approved');

  const handleApplyClick = (scheme) => {
    setSelectedScheme(scheme);
    setSelectedLandId(approvedLands.length > 0 ? (approvedLands[0]._id || approvedLands[0].id) : '');
    setDocuments([]);
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append('file', file);

      setUploadingDoc(true);
      try {
          const res = await api.post('/api/upload-document', formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
          });
          if (res.data.success) {
              setDocuments(prev => [...prev, res.data.file_path]);
              toast.success("Document uploaded!");
          }
      } catch (err) {
          toast.error("Document upload failed");
      } finally {
          setUploadingDoc(false);
      }
  };

  const submitApplication = async () => {
    if (!selectedLandId) {
        toast.error("Please select an approved land.");
        return;
    }
    
    setSubmitting(true);
    try {
        const payload = {
            scheme_id: selectedScheme._id || selectedScheme.id,
            land_id: selectedLandId,
            documents: documents
        };
        const res = await api.post('/api/schemes/apply', payload);
        if (res.data.success) {
            toast.success("Scheme application submitted successfully!");
            setIsModalOpen(false);
            navigate('/dashboard/applications');
        }
    } catch (err) {
        let errorMsg = "Failed to submit application";
        if (err.response?.data?.errors) {
            errorMsg = Object.values(err.response.data.errors).flat().join(", ");
        } else if (err.response?.data?.message) {
            errorMsg = err.response.data.message;
        }
        toast.error(errorMsg);
    } finally {
        setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Government Schemes</h1>
          <p className="text-gray-500 dark:text-[#bbcabf] mt-1">Browse and apply for agricultural schemes and subsidies.</p>
        </div>
        <button 
          onClick={() => navigate('/dashboard/applications')}
          className="bg-white dark:bg-[#1b1c1e] hover:bg-gray-50 dark:hover:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <FileText size={20} className="text-primary" />
          My Applications
        </button>
      </div>

      {/* Warnings based on land status */}
      {!loading && lands.length === 0 && (
        <div className="bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-4 justify-between shadow-sm">
           <div>
              <h3 className="text-lg font-bold text-orange-800 dark:text-orange-400">Action Required: Land Registration</h3>
              <p className="text-orange-700 dark:text-orange-300 text-sm mt-1">No lands registered. Kindly register land for applying into any scheme.</p>
           </div>
           <button 
             onClick={() => navigate('/dashboard/land/add')}
             className="whitespace-nowrap px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-md transition-transform hover:scale-105"
           >
              Register Land Now <ArrowRight size={18} />
           </button>
        </div>
      )}

      {!loading && lands.length > 0 && !hasApprovedLand && (
        <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-4 justify-between shadow-sm">
           <div>
              <h3 className="text-lg font-bold text-amber-800 dark:text-amber-400">Approval Pending</h3>
              <p className="text-amber-700 dark:text-amber-300 text-sm mt-1">Your lands are under verification or not approved. Kindly wait for approval to apply into any scheme.</p>
           </div>
           <button 
             onClick={() => navigate('/dashboard/land')}
             className="whitespace-nowrap px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-md transition-transform hover:scale-105"
           >
              Check Status <ArrowRight size={18} />
           </button>
        </div>
      )}

      <div className="bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center mb-8 shadow-sm">
         <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#bbcabf]" size={20} />
            <input 
              type="text" 
              placeholder="Search schemes..." 
              className="w-full bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-gray-900 dark:text-white focus:outline-none focus:border-primary/50 transition-colors"
            />
         </div>
      </div>

      {/* Smart Recommendations Section */}
      {!loading && recommendedSchemes.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-6">
             <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30">
                <CheckCircle className="text-emerald-400" size={24} />
             </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Smart Recommendations</h2>
                <p className="text-emerald-600 dark:text-emerald-400 text-sm">Based on your approved land profiles and crop data</p>
             </div>
          </div>
          
          <style>
            {`
              @keyframes infinite-scroll {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .animate-infinite-scroll {
                animation: infinite-scroll 30s linear infinite;
                width: max-content;
              }
              .pause-on-hover:hover .animate-infinite-scroll {
                animation-play-state: paused;
              }
            `}
          </style>
          
          {recommendedSchemes.length > 3 ? (
            <div className="relative overflow-hidden w-full flex pause-on-hover pb-4 pt-2">
              <div className="flex animate-infinite-scroll gap-6 px-3">
              {[...recommendedSchemes, ...recommendedSchemes, ...recommendedSchemes, ...recommendedSchemes].map((rec, index) => {
                const activeApp = getActiveApplicationForScheme(rec.scheme._id || rec.scheme.id);
                return (
                  <div 
                    key={`carousel-${rec.scheme._id}-${index}`}
                    className="bg-emerald-900/10 border border-emerald-500/30 rounded-3xl p-6 md:p-8 hover:bg-emerald-900/20 transition-all relative overflow-hidden flex-col flex justify-between w-[85vw] md:w-[450px] shrink-0"
                  >
                    <div className="absolute top-0 right-0 bg-emerald-500 text-white dark:text-[#003824] font-bold text-xs px-4 py-1 rounded-bl-xl">High Match</div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{rec.scheme.title}</h3>
                      <p className="text-emerald-700 dark:text-emerald-200/80 text-sm mb-4 line-clamp-2">{rec.scheme.description}</p>
                      
                      <div className="bg-white/50 dark:bg-emerald-950/50 rounded-xl p-3 mb-6 border border-emerald-200 dark:border-emerald-500/20">
                         <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mb-1">Why this was recommended:</p>
                         <ul className="list-disc list-inside text-xs text-emerald-800 dark:text-emerald-100/70 space-y-1">
                            {rec.reasons.map((reason, i) => (
                              <li key={`reason-${i}`}>{reason}</li>
                            ))}
                         </ul>
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-auto">
                       <span className="text-emerald-600 dark:text-emerald-400 font-bold max-w-[50%] truncate">
                         {Array.isArray(rec.scheme.benefits) ? rec.scheme.benefits[0] : rec.scheme.benefits}
                       </span>
                       {(() => {
                           if (activeApp) {
                               return (
                                   <button 
                                     onClick={() => navigate('/dashboard/applications')}
                                     className="bg-emerald-700 text-white dark:text-emerald-100 px-5 py-2 rounded-xl font-bold flex items-center gap-2 shadow-md hover:bg-emerald-600 transition-colors"
                                   >
                                     Track Status <ArrowRight size={18} />
                                   </button>
                               );
                           }
                           return (
                               <button 
                                 onClick={() => handleApplyClick(rec.scheme)}
                                 className="bg-emerald-500 hover:bg-emerald-400 text-white dark:text-[#003824] px-5 py-2 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                               >
                                 Apply Now <ArrowRight size={18} />
                               </button>
                           );
                       })()}
                    </div>
                  </div>
                )
              })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedSchemes.map((rec, index) => {
                const activeApp = getActiveApplicationForScheme(rec.scheme._id || rec.scheme.id);
                return (
                  <div 
                    key={`grid-${rec.scheme._id}-${index}`}
                    className="bg-emerald-900/10 border border-emerald-500/30 rounded-3xl p-6 md:p-8 hover:bg-emerald-900/20 transition-all relative overflow-hidden flex-col flex justify-between"
                  >
                    <div className="absolute top-0 right-0 bg-emerald-500 text-white dark:text-[#003824] font-bold text-xs px-4 py-1 rounded-bl-xl">High Match</div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{rec.scheme.title}</h3>
                      <p className="text-emerald-700 dark:text-emerald-200/80 text-sm mb-4 line-clamp-2">{rec.scheme.description}</p>
                      
                      <div className="bg-white/50 dark:bg-emerald-950/50 rounded-xl p-3 mb-6 border border-emerald-200 dark:border-emerald-500/20">
                         <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mb-1">Why this was recommended:</p>
                         <ul className="list-disc list-inside text-xs text-emerald-800 dark:text-emerald-100/70 space-y-1">
                            {rec.reasons.map((reason, i) => (
                              <li key={`reason-${i}`}>{reason}</li>
                            ))}
                         </ul>
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-auto">
                       <span className="text-emerald-600 dark:text-emerald-400 font-bold max-w-[50%] truncate">
                         {Array.isArray(rec.scheme.benefits) ? rec.scheme.benefits[0] : rec.scheme.benefits}
                       </span>
                       {(() => {
                           if (activeApp) {
                               return (
                                   <button 
                                     onClick={() => navigate('/dashboard/applications')}
                                     className="bg-emerald-700 text-white dark:text-emerald-100 px-5 py-2 rounded-xl font-bold flex items-center gap-2 shadow-md hover:bg-emerald-600 transition-colors"
                                   >
                                     Track Status <ArrowRight size={18} />
                                   </button>
                               );
                           }
                           return (
                               <button 
                                 onClick={() => handleApplyClick(rec.scheme)}
                                 className="bg-emerald-500 hover:bg-emerald-400 text-white dark:text-[#003824] px-5 py-2 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                               >
                                 Apply Now <ArrowRight size={18} />
                               </button>
                           );
                       })()}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">All Available Schemes</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
           <div className="col-span-full py-12 flex justify-center items-center">
             <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : (
          schemes.map((scheme, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              key={scheme._id || `scheme-${index}`}
              className="bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-3xl p-6 md:p-8 hover:border-primary/30 transition-all group relative overflow-hidden shadow-sm"
            >
              <div className="absolute -right-6 -top-6 w-32 h-32 bg-primary/5 rounded-full blur-[30px] group-hover:bg-primary/10 transition-colors pointer-events-none"></div>
              
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/5 rounded-xl text-primary">
                  <FileText size={28} />
                </div>
                <span className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  Open
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{scheme.title}</h3>
              <p className="text-gray-500 dark:text-[#bbcabf] text-sm mb-6 line-clamp-2">{scheme.description}</p>
              
               <div className="border-t border-gray-200 dark:border-white/10 pt-6 flex items-center justify-between">
                  <div className="text-sm">
                     <p className="text-gray-500 dark:text-[#bbcabf]">Provider</p>
                     <p className="text-gray-900 dark:text-white font-bold">{scheme.provider}</p>
                  </div>
                  {(() => {
                      const activeApp = getActiveApplicationForScheme(scheme._id || scheme.id);
                      if (activeApp) {
                          return (
                              <button 
                                onClick={() => navigate('/dashboard/applications')}
                                className="bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm"
                              >
                                Track Status <ArrowRight size={18} />
                              </button>
                          );
                      }
                      
                      if (hasApprovedLand) {
                          return (
                              <button 
                                onClick={() => handleApplyClick(scheme)}
                                className="bg-primary hover:bg-[#3ecb90] text-white dark:text-[#003824] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-transform hover:scale-105 shadow-md"
                              >
                                Apply Now <ArrowRight size={18} />
                              </button>
                          );
                      }

                      return (
                          <button 
                            disabled
                            className="bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 cursor-not-allowed"
                          >
                            Apply Now <ArrowRight size={18} />
                          </button>
                      );
                  })()}
               </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Scheme Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedScheme && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-[#1b1c1e] rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-200 dark:border-white/10"
            >
              <div className="p-6 border-b border-gray-200 dark:border-white/10 flex justify-between items-center bg-gray-50 dark:bg-[#0d0e10]">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white">Scheme Details</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-300 rounded-full hover:bg-red-100 hover:text-red-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                 <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{selectedScheme.title}</h3>
                    <p className="text-primary font-medium text-sm mt-1">{selectedScheme.provider} • {selectedScheme.type}</p>
                 </div>
                 
                 <div className="bg-gray-50 dark:bg-[#0d0e10] p-4 rounded-xl border border-gray-200 dark:border-white/5">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2"><FileText size={18}/> Description</h4>
                    <p className="text-gray-600 dark:text-[#bbcabf] text-sm leading-relaxed">{selectedScheme.description}</p>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
                        <h4 className="font-bold text-emerald-800 dark:text-emerald-400 mb-2">Eligibility Criteria</h4>
                        <ul className="list-disc list-inside text-sm text-emerald-700 dark:text-emerald-200/80 space-y-1">
                           {Array.isArray(selectedScheme.eligibility) ? selectedScheme.eligibility.map((e, i) => <li key={`eligibility-${i}`}>{e}</li>) : <li>{selectedScheme.eligibility_criteria || selectedScheme.eligibility}</li>}
                        </ul>
                     </div>
                     <div className="bg-blue-50 dark:bg-blue-500/10 p-4 rounded-xl border border-blue-200 dark:border-blue-500/20">
                        <h4 className="font-bold text-blue-800 dark:text-blue-400 mb-2">Benefits</h4>
                        <ul className="list-disc list-inside text-sm text-blue-700 dark:text-blue-200/80 space-y-1">
                           {Array.isArray(selectedScheme.benefits) ? selectedScheme.benefits.map((b, i) => <li key={`benefit-${i}`}>{b}</li>) : <li>{selectedScheme.benefits}</li>}
                        </ul>
                     </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="bg-purple-50 dark:bg-purple-500/10 p-4 rounded-xl border border-purple-200 dark:border-purple-500/20">
                        <h4 className="font-bold text-purple-800 dark:text-purple-400 mb-2">Application Process</h4>
                        <ol className="list-decimal list-inside text-sm text-purple-700 dark:text-purple-200/80 space-y-1">
                           {Array.isArray(selectedScheme.application_process) ? selectedScheme.application_process.map((step, i) => <li key={`process-${i}`}>{step}</li>) : <li>{selectedScheme.application_process}</li>}
                        </ol>
                     </div>
                     <div className="bg-orange-50 dark:bg-orange-500/10 p-4 rounded-xl border border-orange-200 dark:border-orange-500/20">
                        <h4 className="font-bold text-orange-800 dark:text-orange-400 mb-2">Required Documents</h4>
                        <ul className="list-disc list-inside text-sm text-orange-700 dark:text-orange-200/80 space-y-1">
                           {Array.isArray(selectedScheme.required_documents) ? selectedScheme.required_documents.map((doc, i) => <li key={`doc-${i}`}>{doc}</li>) : <li>{selectedScheme.required_documents}</li>}
                        </ul>
                     </div>
                 </div>

                 <div className="border-t border-gray-200 dark:border-white/10 pt-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3">Application Confirmation</h4>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Select Land for Application</label>
                    <select 
                        value={selectedLandId}
                        onChange={(e) => setSelectedLandId(e.target.value)}
                        className="w-full bg-white dark:bg-[#0d0e10] border border-gray-300 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary"
                    >
                        {approvedLands.map((land, idx) => (
                            <option key={`land-${land._id || land.id || idx}`} value={land._id || land.id}>{land.title} ({land.area_acres} Acres) - {land.survey_number}</option>
                        ))}
                    </select>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Only lands verified and approved by the Super Admin are eligible.</p>
                     
                     <div className="mt-4">
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Upload Required Documents</label>
                        <div className="flex items-center gap-4">
                            <label className="bg-gray-100 dark:bg-white/5 border border-gray-300 dark:border-white/10 px-4 py-2 rounded-xl cursor-pointer hover:bg-gray-200 dark:hover:bg-white/10 transition flex items-center gap-2">
                                <FileText size={16} />
                                <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Choose File</span>
                                <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploadingDoc} />
                            </label>
                            {uploadingDoc && <Loader2 className="animate-spin text-primary" size={16} />}
                        </div>
                        {documents.length > 0 && (
                            <div className="mt-3 space-y-2">
                                {documents.map((doc, idx) => (
                                    <div key={`document-${idx}`} className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 p-2 rounded-lg">
                                        <CheckCircle size={16} />
                                        <span className="truncate max-w-xs">{doc.split('/').pop()}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                     </div>
                 </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#0d0e10] flex justify-end gap-3">
                 <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                 >
                    Cancel
                 </button>
                 <button 
                    onClick={submitApplication}
                    disabled={submitting}
                    className="bg-primary hover:bg-[#3ecb90] text-white dark:text-[#003824] px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-transform hover:scale-105 shadow-md disabled:opacity-50"
                 >
                    {submitting ? <Loader2 className="animate-spin" size={20}/> : 'Submit Application'}
                 </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SchemesPage;

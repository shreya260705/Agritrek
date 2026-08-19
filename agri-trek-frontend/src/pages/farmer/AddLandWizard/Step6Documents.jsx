import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Upload, X, FileBadge, Image as ImageIcon } from 'lucide-react';

const Step6Documents = ({ data, updateData }) => {
  const [dragActive, setDragActive] = useState(false);
  const [docType, setDocType] = useState('ownership_certificate');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files) => {
    const newDocs = Array.from(files).map(file => ({
      file,
      name: file.name,
      type: docType,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    }));
    
    updateData({ documents: [...(data.documents || []), ...newDocs] });
  };

  const removeDoc = (index) => {
    const newDocs = [...(data.documents || [])];
    newDocs.splice(index, 1);
    updateData({ documents: newDocs });
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="bg-[#1b1c1e] border border-white/10 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <FileBadge className="text-primary" /> Verification Documents & Images
        </h2>
        
        <p className="text-sm text-[#bbcabf] mb-6">Upload necessary legal documents and recent photographs of the land to verify ownership and process scheme eligibility automatically.</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div>
              <label className="block text-sm font-semibold text-[#bbcabf] mb-2">Document Type</label>
              <select value={docType} onChange={(e) => setDocType(e.target.value)} className="w-full bg-[#0d0e10] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 mb-6">
                 <option value="ownership_certificate">Ownership Certificate (7/12 Extract)</option>
                 <option value="tax_receipt">Recent Tax Receipt</option>
                 <option value="id_proof">Aadhaar / PAN Card</option>
                 <option value="land_photo">Land Photograph</option>
                 <option value="other">Other Supporting Document</option>
              </select>

              <div 
                 onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                 className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors relative
                 ${dragActive ? 'border-primary bg-primary/5' : 'border-white/20 bg-[#0d0e10] hover:border-primary/50'}`}
              >
                 <input type="file" multiple onChange={handleChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.jpg,.jpeg,.png" />
                 <Upload className="mx-auto text-[#bbcabf] mb-4" size={40} />
                 <p className="text-white font-bold text-lg mb-1">Drag and drop files here</p>
                 <p className="text-[#bbcabf] text-sm">or click to browse from your device</p>
                 <p className="text-xs text-white/40 mt-4">Max file size: 5MB. Supported: PDF, JPG, PNG</p>
              </div>
           </div>

           <div>
              <h3 className="text-sm font-semibold text-[#bbcabf] mb-4">Uploaded Files ({(data.documents || []).length})</h3>
              
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                 {(data.documents || []).length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-[#bbcabf] opacity-50 py-10 border border-white/5 rounded-xl border-dashed">
                       <FileText size={32} className="mb-2" />
                       <p className="text-sm">No documents uploaded yet</p>
                    </div>
                 ) : (
                    (data.documents || []).map((doc, idx) => (
                       <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={idx} className="bg-[#0d0e10] border border-white/10 rounded-xl p-3 flex items-center justify-between group hover:border-primary/30 transition-colors">
                          <div className="flex items-center gap-3 overflow-hidden">
                             {doc.preview ? (
                                <img src={doc.preview} alt="preview" className="w-10 h-10 object-cover rounded bg-[#1b1c1e]" />
                             ) : (
                                <div className="w-10 h-10 rounded bg-[#1b1c1e] flex items-center justify-center text-primary shrink-0">
                                   <FileText size={20} />
                                </div>
                             )}
                             <div className="truncate">
                                <p className="text-sm font-bold text-white truncate">{doc.name}</p>
                                <div className="flex gap-2 items-center">
                                   <span className="text-xs text-[#bbcabf] capitalize">{doc.type.replace('_', ' ')}</span>
                                   <span className="w-1 h-1 rounded-full bg-white/20"></span>
                                   <span className="text-xs text-white/50">{doc.size}</span>
                                </div>
                             </div>
                          </div>
                          <button onClick={() => removeDoc(idx)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors shrink-0">
                             <X size={16} />
                          </button>
                       </motion.div>
                    ))
                 )}
              </div>
           </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Step6Documents;

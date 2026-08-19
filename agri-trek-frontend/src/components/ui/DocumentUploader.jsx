import React, { useCallback, useState } from 'react';
import { Upload, X, File, CheckCircle } from 'lucide-react';
import api from '../../services/api';

const DocumentUploader = ({ label, onUploadComplete }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (selectedFile) => {
    setFile(selectedFile);
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await api.post('/api/upload-document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      });

      if (response.data.success) {
        onUploadComplete(response.data.file_path);
      }
    } catch (error) {
      console.error("Upload failed", error);
      setFile(null); // Reset on failure
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setProgress(0);
    onUploadComplete(null);
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-semibold text-[#bbcabf] mb-2">{label}</label>
      
      {!file ? (
        <div 
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer relative ${isDragging ? 'border-primary bg-primary/5' : 'border-white/20 bg-[#0d0e10] hover:border-primary/50'}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" />
          <Upload className="mx-auto text-[#bbcabf] mb-3" size={32} />
          <p className="text-white font-semibold">Drag & drop your file here</p>
          <p className="text-sm text-[#bbcabf] mt-1">or click to browse (PDF, JPG, PNG)</p>
        </div>
      ) : (
        <div className="bg-[#0d0e10] border border-white/20 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 text-primary rounded-lg">
              <File size={24} />
            </div>
            <div>
              <p className="text-white font-semibold text-sm truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-[#bbcabf]">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {uploading ? (
              <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
            ) : (
              <CheckCircle className="text-primary" size={20} />
            )}
            
            <button onClick={removeFile} className="text-[#bbcabf] hover:text-red-400 transition-colors p-1" disabled={uploading}>
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUploader;

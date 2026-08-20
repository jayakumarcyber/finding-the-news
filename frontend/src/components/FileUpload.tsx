import React, { useState, useRef } from 'react';
import { FileExtractionResponse } from '../types/verification';
import { extractFileClaims } from '../services/api';
import { UploadCloud, FileText, Image as ImageIcon, File, X, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

interface FileUploadProps {
  onExtractionSuccess: (response: FileExtractionResponse) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onExtractionSuccess }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    setErrorMsg(null);

    // Client-side file size check (10MB limit)
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMsg('File exceeds the maximum allowed size of 10MB.');
      return;
    }

    // Client-side extension check
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.docx', '.pptx', '.txt'];
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExts.includes(fileExt)) {
      setErrorMsg(`Unsupported file format '${fileExt}'. Supported: JPG, PNG, WEBP, PDF, DOCX, PPTX, TXT.`);
      return;
    }

    setSelectedFile(file);

    // Generate image preview if screenshot / image
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadAndProcess = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setErrorMsg(null);

    const { data, error } = await extractFileClaims(selectedFile);
    setIsUploading(false);

    if (error || !data) {
      setErrorMsg(error || 'Failed to extract text from the file.');
      return;
    }

    onExtractionSuccess(data);
  };

  const getFileIcon = () => {
    if (!selectedFile) return UploadCloud;
    const name = selectedFile.name.toLowerCase();
    if (name.endsWith('.pdf')) return FileText;
    if (name.endsWith('.docx') || name.endsWith('.pptx') || name.endsWith('.txt')) return File;
    return ImageIcon;
  };

  const FileIconComponent = getFileIcon();
  const fileSizeMb = selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : '0';

  return (
    <div className="space-y-4">
      
      {/* Dropzone */}
      {!selectedFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`glass-panel p-8 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-cyan-400 bg-cyan-950/30 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
              : 'border-slate-800 hover:border-cyan-500/40 hover:bg-slate-900/40'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,.pptx,.txt"
            className="hidden"
          />

          <div className="w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto mb-4">
            <UploadCloud className="w-7 h-7" />
          </div>

          <h3 className="text-base font-bold text-white font-sans mb-1">
            Drop news screenshot or document here
          </h3>
          <p className="text-xs text-slate-400 font-mono mb-3">
            Supported: <span className="text-slate-300">JPG, PNG, WEBP, PDF, DOCX, PPTX, TXT</span> (Max 10MB)
          </p>

          <button
            type="button"
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 text-xs font-mono font-bold hover:bg-slate-800 transition-colors"
          >
            Browse Files
          </button>
        </div>
      ) : (
        /* Selected File Card */
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0">
                <FileIconComponent className="w-5 h-5" />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-white font-mono truncate">
                  {selectedFile.name}
                </h4>
                <p className="text-xs font-mono text-slate-400">
                  Size: <span className="text-slate-300">{fileSizeMb} MB</span>
                </p>
              </div>
            </div>

            <button
              onClick={handleRemoveFile}
              disabled={isUploading}
              className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-rose-500/40 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Image Preview */}
          {previewUrl && (
            <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-h-56 flex items-center justify-center p-2">
              <img
                src={previewUrl}
                alt="Uploaded Screenshot Preview"
                className="max-h-52 object-contain rounded-lg"
              />
            </div>
          )}

          {/* Submit Action */}
          <button
            onClick={handleUploadAndProcess}
            disabled={isUploading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-mono text-xs font-bold hover:from-cyan-400 hover:to-blue-500 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Extracting Text & Claims...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Process Document & Extract Claims</span>
              </>
            )}
          </button>

        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

    </div>
  );
};

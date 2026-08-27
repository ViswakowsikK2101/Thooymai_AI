'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Image as ImageIcon, X, Loader2, Recycle } from 'lucide-react';
import Image from 'next/image';

interface ImageUploaderProps {
  onClassify: (file: File) => Promise<void>;
  isLoading: boolean;
}

export default function ImageUploader({ onClassify, isLoading }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 1,
    disabled: isLoading
  });

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    setSelectedFile(null);
  };

  const handleClassify = () => {
    if (selectedFile) {
      onClassify(selectedFile);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
      <div 
        {...getRootProps()} 
        className={`relative w-full h-80 md:h-96 rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center overflow-hidden cursor-pointer
          ${isDragActive ? 'border-emerald-500 bg-emerald-500/10' : 'border-gray-700 hover:border-emerald-400 bg-gray-900/50 hover:bg-gray-800/50'}
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        {preview ? (
          <div className="relative w-full h-full group">
            <Image 
              src={preview} 
              alt="Preview" 
              fill 
              className="object-contain p-2"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <p className="text-white font-medium flex items-center gap-2">
                <UploadCloud className="h-5 w-5" /> Change Image
              </p>
            </div>
            <button 
              onClick={clearImage}
              className="absolute top-4 right-4 p-2 bg-gray-900/80 hover:bg-rose-500 rounded-full text-white transition-colors z-10"
              title="Remove image"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center p-6 text-center">
            <div className="p-4 bg-gray-800 rounded-full mb-4">
              <UploadCloud className={`h-10 w-10 ${isDragActive ? 'text-emerald-400' : 'text-gray-400'}`} />
            </div>
            <p className="text-lg font-medium text-gray-200 mb-2">
              {isDragActive ? 'Drop image here' : 'Drag & drop image here'}
            </p>
            <p className="text-sm text-gray-500 mb-6">
              or click to browse from your device
            </p>
            <div className="flex gap-2 text-xs text-gray-500">
              <span className="flex items-center gap-1 bg-gray-800 px-2 py-1 rounded">
                <ImageIcon className="h-3 w-3" /> JPG, PNG, WEBP
              </span>
            </div>
          </div>
        )}
      </div>

      {preview && (
        <button
          onClick={handleClassify}
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-lg shadow-lg shadow-emerald-900/50 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin" />
              Analyzing Image...
            </>
          ) : (
            <>
              <Recycle className="h-6 w-6" />
              Classify Waste
            </>
          )}
        </button>
      )}
    </div>
  );
}


'use client';

import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, X, RefreshCw, Loader2, Check } from 'lucide-react';
import Image from 'next/image';

interface WebcamCaptureProps {
  onClassify: (file: File) => Promise<void>;
  isLoading: boolean;
}

export default function WebcamCapture({ onClassify, isLoading }: WebcamCaptureProps) {
  const webcamRef = useRef<Webcam>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      setImgSrc(imageSrc);
    }
  }, [webcamRef]);

  const retake = () => {
    setImgSrc(null);
  };

  const handleClassify = async () => {
    if (imgSrc) {
      // Convert base64 to file
      const res = await fetch(imgSrc);
      const blob = await res.blob();
      const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
      onClassify(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
      <div className="relative w-full h-80 md:h-96 rounded-2xl overflow-hidden bg-gray-900 border-2 border-gray-800 shadow-xl">
        {!imgSrc ? (
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              mirrored={true}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10">
              <button
                onClick={capture}
                className="h-16 w-16 bg-emerald-500 hover:bg-emerald-400 rounded-full flex items-center justify-center border-4 border-white/20 shadow-lg transition-transform active:scale-95"
                title="Take photo"
              >
                <Camera className="h-7 w-7 text-white" />
              </button>
            </div>
          </>
        ) : (
          <div className="relative w-full h-full">
            <Image
              src={imgSrc}
              alt="Captured"
              fill
              className="object-contain p-2"
            />
            <button
              onClick={retake}
              disabled={isLoading}
              className="absolute top-4 right-4 p-2.5 bg-gray-900/80 hover:bg-gray-700 text-white rounded-full transition-colors z-10 flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span className="text-sm font-medium pr-1">Retake</span>
            </button>
          </div>
        )}
      </div>

      {imgSrc && (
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
              <Check className="h-6 w-6" />
              Classify Captured Image
            </>
          )}
        </button>
      )}
    </div>
  );
}

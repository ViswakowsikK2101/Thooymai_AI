'use client';

import { useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import ImageUploader from '@/components/ImageUploader';
import WebcamCapture from '@/components/WebcamCapture';
import ClassificationResult from '@/components/ClassificationResult';
import { Upload, Camera } from 'lucide-react';
import { supabase } from '@/lib/supabase';

// Mock function in case backend is down or not set up
const mockClassify = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        waste_class: 'Plastic',
        confidence: 0.92,
        edge_cases: ['Multiple objects detected'],
        explanation: 'The object is identified as a PET plastic bottle (Code 1). These are widely recycled globally and often turned into synthetic fibers or new containers.',
        recycling_methods: '1. Empty liquids.\n2. Crush to save space.\n3. Keep the cap on (most modern facilities prefer this).\n4. Place in your blue recycling bin.',
        environmental_impact: 'If not recycled, PET plastic takes up to 450 years to decompose in a landfill, releasing microplastics into the environment. Recycling a single plastic bottle saves enough energy to power a 60W light bulb for 6 hours.'
      });
    }, 2500);
  });
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'upload' | 'webcam'>('upload');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleClassify = async (file: File) => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      let classificationData;

      if (backendUrl && backendUrl !== 'https://your-hf-space.hf.space') {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch(`${backendUrl}/classify`, {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.detail || 'Classification failed due to a server error');
        }
        classificationData = await response.json();
      } else {
        // Fallback to mock data if backend not configured
        console.log("Backend not configured, using mock data");
        classificationData = await mockClassify();
      }

      setResult(classificationData);
      
      // Save to Supabase history
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Ideally you'd upload the image to Supabase Storage first and get the URL
          // Skipping storage upload in this implementation for simplicity, keeping image_url null
          await supabase.from('scans').insert({
            user_id: user.id,
            waste_class: classificationData.waste_class,
            confidence: classificationData.confidence,
            edge_cases: classificationData.edge_cases,
            explanation: classificationData.explanation,
            recycling_methods: classificationData.recycling_methods,
            environmental_impact: classificationData.environmental_impact,
          });
        }
      } catch (dbError) {
        console.error("Failed to save to history:", dbError);
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during classification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard>
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">AI Waste Classification</h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Upload an image or use your camera to identify waste and learn how to properly dispose of it.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-900 p-1 rounded-xl inline-flex border border-gray-800">
            <button
              onClick={() => { setActiveTab('upload'); setResult(null); setError(null); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'upload' 
                  ? 'bg-gray-800 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Upload className="h-4 w-4" />
              Upload Image
            </button>
            <button
              onClick={() => { setActiveTab('webcam'); setResult(null); setError(null); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'webcam' 
                  ? 'bg-gray-800 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Camera className="h-4 w-4" />
              Use Camera
            </button>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-rose-900/30 border border-rose-500/30 rounded-xl text-rose-300 text-center">
            {error}
          </div>
        )}

        {/* Input Area */}
        <div className="mb-12">
          {activeTab === 'upload' ? (
            <ImageUploader onClassify={handleClassify} isLoading={loading} />
          ) : (
            <WebcamCapture onClassify={handleClassify} isLoading={loading} />
          )}
        </div>

        {/* Results Area */}
        {result && !loading && (
          <div className="mt-8 border-t border-gray-800 pt-8 pb-12">
            <ClassificationResult result={result} />
          </div>
        )}
      </div>
    </AuthGuard>
  );
}

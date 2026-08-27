'use client';

import { motion } from 'framer-motion';
import { Leaf, AlertTriangle, Info, CheckCircle2, Factory, Globe } from 'lucide-react';
import Chatbot from './Chatbot';

interface ResultProps {
  result: {
    waste_class: string;
    item_name?: string;
    confidence: number;
    edge_cases: string[];
    explanation: string;
    recycling_methods: string;
    environmental_impact: string;
  };
}

export default function ClassificationResult({ result }: ResultProps) {
  // Determine colors based on waste type (simplified logic)
  const isRecyclable = ['Recyclable', 'Paper', 'Plastic', 'Glass', 'Metal'].includes(result.waste_class);
  const isOrganic = ['Organic', 'Food', 'Compost'].includes(result.waste_class);
  
  let headerColor = 'from-gray-600 to-gray-400';
  let badgeColor = 'bg-gray-900 text-gray-300 border-gray-700';
  let icon = <Info className="h-8 w-8 text-white" />;

  if (isRecyclable) {
    headerColor = 'from-blue-600 to-cyan-500';
    badgeColor = 'bg-blue-950 text-blue-300 border-blue-800';
    icon = <Factory className="h-8 w-8 text-white" />;
  } else if (isOrganic) {
    headerColor = 'from-emerald-600 to-green-500';
    badgeColor = 'bg-emerald-950 text-emerald-300 border-emerald-800';
    icon = <Leaf className="h-8 w-8 text-white" />;
  }

  const confidencePercentage = Math.round(result.confidence * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto mt-8 flex flex-col gap-6"
    >
      {/* Top Banner: Classification Result */}
      <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
        <div className={`p-6 md:p-8 bg-gradient-to-r ${headerColor} flex flex-col md:flex-row items-center justify-between gap-6`}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              {icon}
            </div>
            <div>
              <h2 className="text-sm font-medium text-white/80 uppercase tracking-wider mb-1">Detected Category</h2>
              <p className="text-3xl md:text-4xl font-bold text-white capitalize">{result.waste_class}</p>
              {result.item_name && (
                <p className="text-sm font-medium text-white/70 mt-1 capitalize flex items-center gap-1">
                  Specific Item: <span className="text-white font-semibold">{result.item_name}</span>
                </p>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="relative h-20 w-20 flex items-center justify-center bg-white/10 rounded-full backdrop-blur-sm">
              <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="6" className="text-white/20" />
                <circle 
                  cx="40" 
                  cy="40" 
                  r="36" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="6" 
                  strokeDasharray={`${(confidencePercentage / 100) * 226} 226`}
                  className="text-white drop-shadow-md transition-all duration-1000 ease-out" 
                />
              </svg>
              <span className="text-xl font-bold text-white">{confidencePercentage}%</span>
            </div>
            <span className="text-xs text-white/80 mt-2 font-medium">Confidence</span>
          </div>
        </div>

        {/* Edge Cases Section */}
        {result.edge_cases && result.edge_cases.length > 0 && (
          <div className="p-4 bg-amber-950/30 border-b border-amber-900/50 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-amber-500 font-medium text-sm">
              <AlertTriangle className="h-4 w-4" />
              <span>Attention:</span>
            </div>
            {result.edge_cases.map((ec, idx) => (
              <span key={idx} className="px-3 py-1 bg-amber-900/40 border border-amber-700/50 text-amber-300 text-xs rounded-full">
                {ec}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Explanation Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-900 p-6 rounded-2xl border border-gray-800"
        >
          <div className="flex items-center gap-2 mb-4 text-gray-300">
            <Info className="h-5 w-5 text-emerald-400" />
            <h3 className="text-lg font-semibold">AI Explanation</h3>
          </div>
          <p className="text-gray-400 leading-relaxed text-sm">
            {result.explanation}
          </p>
        </motion.div>

        {/* Recycling Methods Card */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-900 p-6 rounded-2xl border border-gray-800"
        >
          <div className="flex items-center gap-2 mb-4 text-gray-300">
            <CheckCircle2 className="h-5 w-5 text-teal-400" />
            <h3 className="text-lg font-semibold">How to Handle</h3>
          </div>
          <div className="prose prose-invert prose-sm max-w-none text-gray-400 whitespace-pre-wrap">
            {result.recycling_methods}
          </div>
        </motion.div>
      </div>

      {/* Environmental Impact Full Width */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gray-900 p-6 md:p-8 rounded-2xl border border-gray-800 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Globe className="h-32 w-32" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4 text-gray-300">
            <Globe className="h-5 w-5 text-emerald-500" />
            <h3 className="text-lg font-semibold">Environmental Impact</h3>
          </div>
          <p className="text-gray-400 leading-relaxed">
            {result.environmental_impact}
          </p>
        </div>
      </motion.div>

      {/* Interactive Chatbot */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Chatbot contextStr={`Waste detected: ${result.item_name || result.waste_class} (Category: ${result.waste_class}). Explanation given: ${result.explanation}`} />
      </motion.div>
    </motion.div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { supabase, ScanRecord } from '@/lib/supabase';
import Image from 'next/image';
import { format } from 'date-fns';
import { Trash2, Search, Filter, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ScanHistory() {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);

  useEffect(() => {
    fetchScans();
  }, []);

  const fetchScans = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('scans')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setScans(data || []);
    } catch (error) {
      console.error('Error fetching scans:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteScan = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      const { error } = await supabase.from('scans').delete().eq('id', id);
      if (error) throw error;
      setScans(scans.filter(scan => scan.id !== id));
      if (selectedScan?.id === id) setSelectedScan(null);
    } catch (error) {
      console.error('Error deleting scan:', error);
    }
  };

  const uniqueClasses = Array.from(new Set(scans.map(s => s.waste_class)));
  const filteredScans = filter === 'all' ? scans : scans.filter(s => s.waste_class === filter);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (scans.length === 0) {
    return (
      <div className="text-center py-20 bg-gray-900 rounded-2xl border border-gray-800">
        <div className="bg-gray-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Search className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-xl font-medium text-gray-200 mb-2">No scans yet</h3>
        <p className="text-gray-500 mb-6">Head over to the dashboard to classify your first waste item.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-gray-900 p-4 rounded-xl border border-gray-800">
        <div className="flex items-center gap-2 text-gray-400 mr-2">
          <Filter className="h-4 w-4" />
          <span className="text-sm font-medium">Filter:</span>
        </div>
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            filter === 'all' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-gray-800 text-gray-400 hover:text-gray-200'
          }`}
        >
          All
        </button>
        {uniqueClasses.map(cls => (
          <button
            key={cls}
            onClick={() => setFilter(cls)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${
              filter === cls ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            {cls}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <AnimatePresence>
          {filteredScans.map((scan) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={scan.id}
              onClick={() => setSelectedScan(scan)}
              className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-emerald-500/50 transition-colors cursor-pointer group"
            >
              <div className="relative h-48 w-full bg-gray-800">
                {scan.image_url ? (
                  <Image
                    src={scan.image_url}
                    alt={scan.waste_class}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="h-10 w-10 text-gray-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-80" />
                <button
                  onClick={(e) => deleteScan(scan.id, e)}
                  className="absolute top-3 right-3 p-2 bg-gray-900/80 hover:bg-rose-500/90 text-gray-400 hover:text-white rounded-full opacity-0 group-hover:opacity-100 transition-all z-10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-3 flex flex-col">
                  <span className="px-2.5 py-1 bg-gray-900/80 backdrop-blur-sm text-white text-xs font-medium rounded-md capitalize mb-1 inline-block w-fit">
                    {scan.waste_class}
                  </span>
                  <span className="text-gray-300 text-xs drop-shadow-md">
                    {format(new Date(scan.created_at), 'MMM d, yyyy h:mm a')}
                  </span>
                </div>
                <div className="absolute bottom-3 right-3">
                  <span className="text-emerald-400 text-sm font-bold drop-shadow-md">
                    {Math.round(scan.confidence * 100)}%
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal for Details */}
      <AnimatePresence>
        {selectedScan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedScan(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto border border-gray-700 shadow-2xl z-10"
            >
              <div className="sticky top-0 bg-gray-900/90 backdrop-blur-md p-4 border-b border-gray-800 flex justify-between items-center z-20">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <span className="capitalize text-emerald-400">{selectedScan.waste_class}</span> Details
                </h3>
                <button
                  onClick={() => setSelectedScan(null)}
                  className="p-2 text-gray-400 hover:text-white bg-gray-800 rounded-full"
                >
                  <Trash2 className="h-4 w-4 hidden" /> {/* Hidden icon for spacing? No, just use X */}
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {selectedScan.image_url && (
                  <div className="relative h-64 w-full rounded-xl overflow-hidden bg-gray-800">
                    <Image src={selectedScan.image_url} alt="Scan" fill className="object-contain" />
                  </div>
                )}
                
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Explanation</h4>
                  <p className="text-gray-200 bg-gray-800/50 p-4 rounded-xl leading-relaxed text-sm">
                    {selectedScan.explanation}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Recycling Methods</h4>
                  <p className="text-gray-200 bg-gray-800/50 p-4 rounded-xl leading-relaxed text-sm whitespace-pre-wrap">
                    {selectedScan.recycling_methods}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

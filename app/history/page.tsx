'use client';

import AuthGuard from '@/components/AuthGuard';
import ScanHistory from '@/components/ScanHistory';
import { History } from 'lucide-react';

export default function HistoryPage() {
  return (
    <AuthGuard>
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-800">
          <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
            <History className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Scan History</h1>
            <p className="text-gray-400 text-sm">Review your previous classifications and insights</p>
          </div>
        </div>

        <ScanHistory />
      </div>
    </AuthGuard>
  );
}

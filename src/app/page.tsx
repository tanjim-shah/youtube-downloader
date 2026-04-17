'use client';

import { useState } from 'react';
import DownloadForm from '@/components/DownloadForm';
import DownloadList from '@/components/DownloadList';
import QueueList from '@/components/QueueList';

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="text-5xl">🎬</span>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-red-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              YouTube Downloader
            </h1>
          </div>
          <p className="text-slate-400 text-lg">Download videos in HD quality • Audio extraction • Playlist support</p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Download Form */}
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl p-6 border border-slate-700">
              <DownloadForm onDownloadAdded={() => setRefreshKey(k => k + 1)} />
            </div>
          </div>

          {/* Right Column - Downloads & Queue */}
          <div className="space-y-6">
            {/* Queue Section */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-2xl">📥</span> Download Queue
              </h2>
              <QueueList />
            </div>

            {/* Completed Downloads */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-2xl">✅</span> Completed Downloads
              </h2>
              <DownloadList refreshKey={refreshKey} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-slate-500">
          <p>Powered by yt-dlp + FFmpeg • Fast & Secure Downloads</p>
        </div>
      </div>
    </div>
  );
}
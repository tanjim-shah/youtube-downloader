'use client';

import { useState, useEffect } from 'react';

interface QueueItem {
  id: string;
  videoId: string;
  title: string;
  status: 'queued' | 'downloading' | 'completed' | 'error';
  progress?: number;
  quality?: string;
  type?: string;
  error?: string;
}

export default function QueueList() {
  const [queue, setQueue] = useState<QueueItem[]>([]);

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await fetch('/api/queue');
      const data = await res.json();
      setQueue(data.queue || []);
    } catch (err) {
      console.error('Failed to fetch queue:', err);
    }
  };

  const cancelDownload = async (id: string) => {
    try {
      await fetch(`/api/queue?id=${id}`, { method: 'DELETE' });
      fetchQueue();
    } catch (err) {
      console.error('Failed to cancel:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'queued': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'downloading': return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
      case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'error': return 'bg-red-500/20 text-red-400 border-red-500/50';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'queued': return '⏳';
      case 'downloading': return '📥';
      case 'completed': return '✅';
      case 'error': return '❌';
      default: return '❓';
    }
  };

  return (
    <div>
      {queue.length === 0 ? (
        <div className="text-center py-8 text-slate-400">
          <span className="text-4xl mb-2 block">📭</span>
          <p>No downloads in queue</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {queue.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl p-4 border ${getStatusColor(item.status)}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getStatusIcon(item.status)}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold line-clamp-1">{item.title}</p>
                  <div className="flex items-center gap-2 text-sm opacity-75">
                    <span>{item.type === 'audio' ? '🎵 Audio' : '🎬 Video'}</span>
                    {item.quality && <span>• {item.quality}</span>}
                  </div>
                </div>
                {item.status === 'queued' && (
                  <button
                    onClick={() => cancelDownload(item.id)}
                    className="px-3 py-1 bg-red-500/50 rounded-lg hover:bg-red-500/70 transition"
                  >
                    ✕
                  </button>
                )}
              </div>
              {item.status === 'downloading' && item.progress !== undefined && (
                <div className="mt-3">
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 to-pink-500 transition-all"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <p className="text-xs mt-1 text-right">{item.progress}%</p>
                </div>
              )}
              {item.status === 'error' && item.error && (
                <p className="text-xs mt-2 opacity-75">Error: {item.error}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
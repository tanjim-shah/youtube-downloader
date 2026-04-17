'use client';

import { useState, useEffect } from 'react';

interface DownloadItem {
  id: string;
  title: string;
  videoId: string;
  thumbnail: string;
  quality?: string;
  type: string;
  size: string;
  downloadedAt: string;
  filePath?: string;
}

interface DownloadListProps {
  refreshKey: number;
}

export default function DownloadList({ refreshKey }: DownloadListProps) {
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDownloads();
  }, [refreshKey]);

  const fetchDownloads = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setDownloads(data.downloads || []);
    } catch (err) {
      console.error('Failed to fetch downloads:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteDownload = async (id: string) => {
    try {
      await fetch(`/api/history?id=${id}`, { method: 'DELETE' });
      fetchDownloads();
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <span className="text-slate-400">Loading...</span>
      </div>
    );
  }

  return (
    <div>
      {downloads.length === 0 ? (
        <div className="text-center py-8 text-slate-400">
          <span className="text-4xl mb-2 block">📂</span>
          <p>No completed downloads yet</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {downloads.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900/50 rounded-xl p-4 border border-slate-600 hover:border-slate-500 transition"
            >
              <div className="flex gap-3">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-24 h-14 object-cover rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold line-clamp-1">{item.title}</p>
                  <div className="flex items-center gap-2 text-slate-400 text-xs mt-1">
                    <span>{item.type === 'audio' ? '🎵 MP3' : '🎬 Video'}</span>
                    {item.quality && <span>• {item.quality}</span>}
                    <span>• {item.size}</span>
                  </div>
                  <p className="text-slate-500 text-xs mt-1">
                    📅 {formatDate(item.downloadedAt)}
                  </p>
                </div>
                <button
                  onClick={() => deleteDownload(item.id)}
                  className="px-3 py-1 text-red-400 hover:bg-red-500/20 rounded-lg transition"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
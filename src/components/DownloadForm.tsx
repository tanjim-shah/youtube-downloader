'use client';

import { useState } from 'react';

interface VideoInfo {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  formats: Format[];
  isPlaylist: boolean;
  playlistTitle?: string;
  playlistCount?: number;
}

interface Format {
  format_id: string;
  ext: string;
  quality: string;
  filesize?: number;
  format_note?: string;
}

export default function DownloadForm({ onDownloadAdded }: { onDownloadAdded: () => void }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [selectedFormat, setSelectedFormat] = useState('best');
  const [selectedQuality, setSelectedQuality] = useState('720p');
  const [downloadType, setDownloadType] = useState<'video' | 'audio'>('video');

  const fetchVideoInfo = async () => {
    if (!url.trim()) {
      setError('Please enter a YouTube URL');
      return;
    }

    setLoading(true);
    setError('');
    setVideoInfo(null);

    try {
      const res = await fetch(`/api/video?url=${encodeURIComponent(url)}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch video info');
      }

      setVideoInfo(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startDownload = async () => {
    if (!videoInfo) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          videoId: videoInfo.id,
          title: videoInfo.title,
          format: selectedFormat,
          quality: selectedQuality,
          type: downloadType,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to start download');
      }

      setUrl('');
      setVideoInfo(null);
      onDownloadAdded();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">⬇️</span> Paste YouTube URL
      </h2>

      {/* URL Input */}
      <div className="space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="flex-1 bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-red-500 transition"
          />
          <button
            onClick={fetchVideoInfo}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold rounded-xl hover:from-red-600 hover:to-pink-600 transition disabled:opacity-50"
          >
            {loading ? '⏳' : '🔍'}
          </button>
        </div>

        {/* Download Type Toggle */}
        {videoInfo && (
          <div className="flex gap-2">
            <button
              onClick={() => setDownloadType('video')}
              className={`flex-1 py-2 px-4 rounded-xl font-bold transition ${
                downloadType === 'video'
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              🎬 Video
            </button>
            <button
              onClick={() => setDownloadType('audio')}
              className={`flex-1 py-2 px-4 rounded-xl font-bold transition ${
                downloadType === 'audio'
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              🎵 Audio Only
            </button>
          </div>
        )}

        {/* Quality Selection for Video */}
        {videoInfo && downloadType === 'video' && (
          <div>
            <label className="text-slate-300 text-sm mb-2 block">Select Quality</label>
            <div className="flex gap-2 flex-wrap">
              {['144p', '360p', '480p', '720p', '1080p'].map((q) => (
                <button
                  key={q}
                  onClick={() => setSelectedQuality(q)}
                  className={`py-2 px-4 rounded-xl font-bold transition ${
                    selectedQuality === q
                      ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4">
            <p className="text-red-400">❌ {error}</p>
          </div>
        )}

        {/* Video Info Preview */}
        {videoInfo && (
          <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-600">
            <div className="flex gap-4">
              <img
                src={videoInfo.thumbnail}
                alt={videoInfo.title}
                className="w-40 h-24 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="text-white font-bold line-clamp-2">{videoInfo.title}</h3>
                <div className="flex items-center gap-2 mt-2 text-slate-400 text-sm">
                  <span>⏱️ {videoInfo.duration}</span>
                  {videoInfo.isPlaylist && (
                    <span>📁 {videoInfo.playlistCount} videos</span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={startDownload}
              disabled={loading}
              className="w-full mt-4 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold rounded-xl hover:from-red-600 hover:to-pink-600 transition disabled:opacity-50"
            >
              {loading ? '⏳ Adding to Queue...' : '🎬 Start Download'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
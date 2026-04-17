import { NextRequest, NextResponse } from 'next/server';
import { execFile } from 'child_process';
import { promisify } from 'util';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'URL is required' }, { status: 400 });
  }

  try {
    // Validate YouTube URL
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    if (!youtubeRegex.test(url)) {
      return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
    }

    // Get video info using yt-dlp
    const args = [
      '--dump-json',
      '--no-download',
      '--no-playlist',
      url
    ];

    const execPromise = promisify(execFile);
    const result = await execPromise('yt-dlp', args);
    let output = result.stdout?.toString() || '';

    if (!output && result.stderr) {
      output = result.stderr.toString();
    }

    let videoData;
    try {
      videoData = JSON.parse(output.trim());
    } catch {
      // Try parsing as JSON lines for playlists
      const lines = output.trim().split('\n');
      videoData = JSON.parse(lines[0]);
    }

    const videoInfo = {
      id: videoData.id,
      title: videoData.title || 'Untitled',
      thumbnail: videoData.thumbnail || `https://img.youtube.com/vi/${videoData.id}/hqdefault.jpg`,
      duration: formatDuration(videoData.duration || 0),
      isPlaylist: url.includes('list='),
      playlistTitle: videoData.playlist_title || null,
      playlistCount: videoData.playlist_count || null,
      formats: extractFormats(videoData.formats || []),
    };

    return NextResponse.json(videoInfo);
  } catch (error: any) {
    console.error('Video info error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch video info' },
      { status: 500 }
    );
  }
}

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function extractFormats(formats: any[]) {
  const seen = new Set<string>();
  const uniqueFormats = [];

  for (const fmt of formats) {
    const key = `${fmt.ext}-${fmt.quality}`;
    if (!seen.has(key) && (fmt.ext === 'mp4' || fmt.ext === 'webm' || fmt.ext === 'm4a' || fmt.ext === 'mp3')) {
      seen.add(key);
      uniqueFormats.push({
        format_id: fmt.format_id,
        ext: fmt.ext,
        quality: fmt.quality || fmt.format_note || 'unknown',
        filesize: fmt.filesize,
        format_note: fmt.format_note,
      });
    }
  }

  return uniqueFormats.slice(0, 20);
}
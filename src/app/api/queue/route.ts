import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { exec as execCallback } from 'child_process';
import { promisify } from 'util';
import { spawn } from 'child_process';

const exec = promisify(execCallback);

const QUEUE_FILE = join(process.cwd(), 'queue.json');
const HISTORY_FILE = join(process.cwd(), 'history.json');
const DOWNLOADS_DIR = join(process.cwd(), 'downloads');

interface QueueItem {
  id: string;
  url: string;
  videoId: string;
  title: string;
  quality: string;
  type: 'video' | 'audio';
  status: 'queued' | 'downloading' | 'completed' | 'error';
  progress: number;
  error?: string;
  createdAt: string;
  completedAt?: string;
}

interface HistoryItem {
  id: string;
  title: string;
  videoId: string;
  thumbnail: string;
  quality?: string;
  type: string;
  size: string;
  downloadedAt: string;
  filePath: string;
}

function getQueue(): QueueItem[] {
  if (!existsSync(QUEUE_FILE)) return [];
  try {
    return JSON.parse(readFileSync(QUEUE_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function saveQueue(queue: QueueItem[]) {
  writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2));
}

function getHistory(): HistoryItem[] {
  if (!existsSync(HISTORY_FILE)) return [];
  try {
    return JSON.parse(readFileSync(HISTORY_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function saveHistory(history: HistoryItem[]) {
  writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}

export async function GET() {
  const queue = getQueue();
  return NextResponse.json({ queue });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'ID is required' }, { status: 400 });
  }

  let queue = getQueue();
  queue = queue.filter((item) => item.id !== id);
  saveQueue(queue);

  return NextResponse.json({ success: true, queue });
}

// Process queue - this would be called by a cron or separate process
export async function POST() {
  let queue = getQueue();
  const downloading = queue.find((item) => item.status === 'downloading');

  if (downloading) {
    return NextResponse.json({ message: 'Already processing', queue });
  }

  const nextItem = queue.find((item) => item.status === 'queued');

  if (!nextItem) {
    return NextResponse.json({ message: 'Queue is empty', queue });
  }

  // Update status to downloading
  const itemIndex = queue.findIndex((item) => item.id === nextItem.id);
  queue[itemIndex].status = 'downloading';
  saveQueue(queue);

  // Start download process
  const { spawn } = await import('child_process');
  
  let args: string[];
  
  if (nextItem.type === 'audio') {
    args = [
      '-x',
      '--audio-format', 'mp3',
      '--audio-quality', '0',
      '-o', join(DOWNLOADS_DIR, '%(title)s.%(ext)s'),
      nextItem.url
    ];
  } else {
    args = [
      '-f', `best[height<=${nextItem.quality.replace('p', '')}]`,
      '-o', join(DOWNLOADS_DIR, '%(title)s.%(ext)s'),
      nextItem.url
    ];
  }

  const proc = spawn('yt-dlp', args);

  proc.stdout?.on('data', (data) => {
    const output = data.toString();
    // Parse progress
    const progressMatch = output.match(/(\d+\.?\d*)%/);
    if (progressMatch) {
      const progress = parseFloat(progressMatch[1]);
      queue = getQueue();
      const idx = queue.findIndex((item) => item.id === nextItem.id);
      if (idx !== -1) {
        queue[idx].progress = Math.min(progress, 99);
        saveQueue(queue);
      }
    }
  });

  proc.stderr?.on('data', (data) => {
    console.log('yt-dlp:', data.toString());
  });

  proc.on('close', (code) => {
    queue = getQueue();
    const idx = queue.findIndex((item) => item.id === nextItem.id);
    
    if (code === 0 && idx !== -1) {
      queue[idx].status = 'completed';
      queue[idx].progress = 100;
      queue[idx].completedAt = new Date().toISOString();
      saveQueue(queue);

      // Add to history
      const history = getHistory();
      history.unshift({
        id: nextItem.id,
        title: nextItem.title,
        videoId: nextItem.videoId,
        thumbnail: `https://img.youtube.com/vi/${nextItem.videoId}/hqdefault.jpg`,
        quality: nextItem.quality,
        type: nextItem.type,
        size: 'N/A',
        downloadedAt: new Date().toISOString(),
        filePath: DOWNLOADS_DIR,
      });
      saveHistory(history);
    } else if (idx !== -1) {
      queue[idx].status = 'error';
      queue[idx].error = 'Download failed';
      saveQueue(queue);
    }
  });

  return NextResponse.json({ success: true, item: nextItem, queue });
}
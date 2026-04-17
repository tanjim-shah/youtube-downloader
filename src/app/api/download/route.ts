import { NextRequest, NextResponse } from 'next/server';
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

const QUEUE_FILE = join(process.cwd(), 'queue.json');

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

function getQueue(): QueueItem[] {
  if (!existsSync(QUEUE_FILE)) {
    return [];
  }
  try {
    return JSON.parse(readFileSync(QUEUE_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function saveQueue(queue: QueueItem[]) {
  mkdirSync(process.cwd(), { recursive: true });
  writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, videoId, title, quality, type } = body;

    if (!url || !videoId) {
      return NextResponse.json({ error: 'URL and videoId are required' }, { status: 400 });
    }

    const queue = getQueue();

    // Check if already in queue
    const existing = queue.find(
      (item) => item.url === url && item.status !== 'completed'
    );

    if (existing) {
      return NextResponse.json({ error: 'Video already in queue', queue }, { status: 400 });
    }

    const newItem: QueueItem = {
      id: uuidv4(),
      url,
      videoId,
      title: title || 'Unknown',
      quality: quality || '720p',
      type: type || 'video',
      status: 'queued',
      progress: 0,
      createdAt: new Date().toISOString(),
    };

    queue.push(newItem);
    saveQueue(queue);

    return NextResponse.json({
      success: true,
      item: newItem,
      queue,
    });
  } catch (error: any) {
    console.error('Download error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  const queue = getQueue();
  return NextResponse.json({ queue });
}
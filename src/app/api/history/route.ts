import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const HISTORY_FILE = join(process.cwd(), 'history.json');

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
  const history = getHistory();
  return NextResponse.json({ downloads: history });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'ID is required' }, { status: 400 });
  }

  let history = getHistory();
  history = history.filter((item) => item.id !== id);
  saveHistory(history);

  return NextResponse.json({ success: true, downloads: history });
}
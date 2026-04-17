# 🎬 YouTube Downloader

A full-stack YouTube video downloader web application built with Next.js 16, yt-dlp, and Tailwind CSS.

## ✨ Features

- **Paste YouTube URL** - Supports single videos and playlists
- **Video Details** - Shows title, thumbnail, duration before download
- **Multiple Quality Options** - 144p, 360p, 480p, 720p, 1080p HD
- **Audio Extraction** - Download MP3 audio only
- **Download Progress** - Real-time progress for each download
- **Queue System** - Manage multiple downloads
- **Download History** - Save and view past downloads

## 🛠️ Tech Stack

- **Frontend:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **Backend:** Next.js API Routes
- **Video Processing:** yt-dlp
- **Language:** TypeScript

## 📦 Prerequisites

Before running this project, make sure you have:

1. **Node.js 18+** installed
2. **yt-dlp** installed on your system
3. **FFmpeg** installed (for merging video/audio)

### Install yt-dlp

```bash
# Linux/macOS
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp

# or with pip
pip install yt-dlp

# macOS with Homebrew
brew install yt-dlp
```

### Install FFmpeg

```bash
# Linux
sudo apt install ffmpeg

# macOS
brew install ffmpeg

# Windows (with scoop)
scoop install ffmpeg
```

## 🚀 Installation

1. **Clone the repository**
```bash
git clone https://github.com/limonshah-code/youtube-downloader.git
cd youtube-downloader
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open in browser**
```
http://localhost:3000
```

## 📁 Project Structure

```
youtube-downloader/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── video/route.ts    # Fetch video info
│   │   │   ├── download/route.ts  # Add to queue
│   │   │   ├── queue/route.ts    # Manage queue
│   │   │   └── history/route.ts  # Download history
│   │   ├── page.tsx              # Main page
│   │   └── globals.css           # Styles
│   └── components/
│       ├── DownloadForm.tsx      # URL input form
│       ├── QueueList.tsx         # Active downloads
│       └── DownloadList.tsx      # Completed downloads
├── downloads/                    # Downloaded files
├── queue.json                    # Queue data
├── history.json                  # History data
└── package.json
```

## 🎮 Usage

1. **Enter URL** - Paste a YouTube video or playlist URL
2. **Fetch Info** - Click the search button to get video details
3. **Select Options** - Choose video (with quality) or audio only
4. **Start Download** - Add to queue and download will start
5. **Track Progress** - Watch real-time progress in the queue
6. **View History** - All completed downloads appear in history

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|-----------|-------------|
| GET | `/api/video?url=...` | Fetch video/playlist info |
| POST | `/api/download` | Add download to queue |
| GET | `/api/queue` | Get current queue |
| DELETE | `/api/queue?id=...` | Remove from queue |
| POST | `/api/queue` | Process next in queue |
| GET | `/api/history` | Get download history |
| DELETE | `/api/history?id=...` | Delete history item |

## ⚠️ Important Notes

- Downloads are saved to the `downloads/` folder
- Queue and history are stored as JSON files
- For production, consider using a proper database
- Some videos may be geo-restricted or age-limited

## 📝 License

MIT License - Feel free to use and modify!

## 🤝 Contributing

Pull requests are welcome!

---

Made with ❤️ using Next.js + yt-dlp
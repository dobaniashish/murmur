# Murmur

A modern web application for real-time speech-to-text transcription using Whisper AI models. Runs entirely in your browser with optional WebGPU acceleration.

## Features

- **Push-to-Talk Transcription** - Hold to record, release to transcribe with visual feedback
- **Multiple Whisper Models** - Choose from 4 models with different accuracy/speed tradeoffs:
  - Tiny (~75 MB) - Fastest
  - Base (~150 MB) - Balanced
  - Small (~500 MB) - Better accuracy (default)
  - Medium (~1.5 GB) - Highest accuracy
- **WebGPU Acceleration** - Optional GPU acceleration for faster inference
- **Transcription History** - Browse, copy, and manage past transcriptions
- **Dark/Light Theme** - System-aware theme with manual toggle
- **Fully Local** - All processing happens in your browser, no server required

## Tech Stack

- **React 19** with TypeScript
- **Vite 8** for blazing fast builds
- **Tailwind CSS 4** with shadcn/ui components
- **Transformers.js** for running Whisper models in-browser
- **Web Workers** for non-blocking transcription

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- pnpm (recommended) or npm
- Modern browser with Web Workers support
- Microphone access

### Installation

```bash
# Clone the repository
git clone https://github.com/dobaniashish/murmur.git
cd murmur

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### Available Scripts

| Command        | Description                       |
| -------------- | --------------------------------- |
| `pnpm dev`     | Start development server with HMR |
| `pnpm build`   | Build for production              |
| `pnpm preview` | Preview production build          |
| `pnpm lint`    | Run ESLint                        |

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── providers/       # Context providers
│   ├── home/            # Home page components
│   └── ...
├── pages/               # Page components
├── hooks/               # Custom React hooks
├── workers/             # Web Workers (ASR processing)
├── types/               # TypeScript definitions
└── lib/                 # Utilities
```

## How It Works

1. Audio is captured via the MediaRecorder API when holding the push-to-talk button
2. The recording is sent to a Web Worker for processing
3. Transformers.js loads the selected Whisper model and runs inference
4. Transcribed text is returned and displayed in the UI
5. History is persisted to localStorage

## Browser Requirements

- Modern browser (Chrome, Firefox, Edge, Safari)
- Microphone permission
- WebGPU support (optional, for acceleration)
- Storage for model files (75MB - 1.5GB depending on model)

## License

MIT

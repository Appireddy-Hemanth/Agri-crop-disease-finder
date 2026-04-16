# AgriVision - Crop Disease Finder

AgriVision is a React + Vite application for crop disease detection with a hybrid AI pipeline:

- Backend AI inference using Gemini (server-side only)
- On-device deep learning fallback using TensorFlow.js MobileNet
- Local computer-vision fallback for offline resilience

## Security Model

- No provider API key is stored in frontend code.
- Secrets are only read from server environment variables.
- Root `.env` is ignored and should not contain secrets.

## Tech Stack

- Frontend: React, Vite, Framer Motion
- Backend: Express
- Deep Learning: `@tensorflow/tfjs`, `@tensorflow-models/mobilenet`

## Install

```bash
npm install
```

## Environment

Create `server/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
# Optional multi-key rotation:
# GEMINI_API_KEYS=key1,key2,key3
```

Do not place API keys in root `.env` or any client-visible variable.

## Run

Frontend only:

```bash
npm run dev
```

Backend only:

```bash
npm run dev:server
```

Frontend + backend:

```bash
npm run dev:full
```

## Build

```bash
npm run build
npm run start
```

## AI Pipeline Order

1. Backend Gemini model
2. Browser deep-learning fallback (MobileNet)
3. Local image analyzer fallback

This keeps predictions available even when backend AI is unavailable.

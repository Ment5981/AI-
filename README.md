# AI E-commerce Detail Page Builder

Upload a product photo → AI generates an editable, Tailwind-styled detail page → drag, edit, ask AI to refine → export as HTML or React.

Built on **Puck** (visual editor), **Next.js 15**, **Tailwind v4**, **OpenAI Vision + Structured Outputs**, **Prisma + SQLite**.

## Quick start

```bash
# 1. Install
npm install

# 2. Set up env
cp .env.example .env
# then edit .env and paste your OPENAI_API_KEY / DASHSCOPE_API_KEY

# 3. Init DB
npx prisma migrate dev --name init

# 4. Run
npm run dev
```

Open <http://localhost:3000>.

## wan2.7 image setup

This project proxies wan2.7 image requests through server-side Next.js API routes so your DashScope API key is never exposed in browser code.

Add your Alibaba Cloud Model Studio / DashScope key manually in `.env`:

```bash
DASHSCOPE_API_KEY=your_dashscope_api_key_here
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/api/v1
DASHSCOPE_IMAGE_MODEL=wan2.7-image-pro
```

For Singapore region, use `https://dashscope-intl.aliyuncs.com/api/v1` instead. Beijing and Singapore API keys/base URLs cannot be mixed.

After changing `.env`, restart `npm run dev`.

### Generate image or edit image

Call the local API route:

```bash
curl http://localhost:3000/api/images/wan \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "一只可爱的海獭宝宝",
    "n": 1,
    "size": "2K",
    "watermark": false,
    "thinking_mode": true
  }'
```

For image editing, pass public image URLs or Base64 data URLs in `images`:

```bash
curl http://localhost:3000/api/images/wan \
  -H "Content-Type: application/json" \
  -d '{
    "images": [
      "https://example.com/car.webp",
      "https://example.com/paint.webp"
    ],
    "prompt": "把图2的涂鸦喷绘在图1的汽车上",
    "size": "2K",
    "watermark": false
  }'
```

The route forwards requests to DashScope `multimodal-generation/generation` and automatically uses `DASHSCOPE_IMAGE_MODEL`.

## How it works

```
upload image  ──►  /api/upload          (saves to /public/uploads)
              ──►  /api/ai/generate     (gpt-4o-mini Vision → Puck JSON, zod-validated)
              ──►  /api/projects        (persist)
              ──►  /editor/[id]         (Puck editor + AI chat sidebar)
              ──►  /api/export/[id]     (?format=html | react)
```

## Tech choices (why)

- **Puck** — the only one of {Puck, Craft.js, GrapesJS} that is React-native, JSON-schema-driven, Tailwind-friendly, with a built-in field editor and SSR renderer. We use its `Config` + `Data` types directly and let OpenAI emit the same JSON.
- **gpt-4o-mini + Structured Outputs** — image-in, schema-validated JSON-out, $cheap.
- **Tailwind v4 with predefined static classes** — per Puck's official guide; every variant is a literal class string in source so JIT compiles them.

## Scripts

| script | what |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | production build |
| `npm run db:migrate` | run/apply prisma migrations |
| `npm run db:generate` | regenerate prisma client |

# RAG, Explained

A static Vite + React site that shows the same questions answered **without RAG** and **with RAG**,
the 5 pipeline steps, and how chunks are stored in Qdrant.

The RAG backend (LangChain + Qdrant + Streamlit) lives in its own repo:
[arunak1998/Rag_V1](https://github.com/arunak1998/Rag_V1).

All data on the site comes from `src/data/demo.json`, recorded once by the backend's
`export_demo_data.py`. The site makes no API calls, so it deploys on its own.

## Run locally

```bash
git clone https://github.com/arunak1998/rag_website.git
cd rag_website
npm install
npm run dev
```

Open the `http://localhost:5173` link it prints.

## Deploy on Vercel

1. In Vercel, click **Add New → Project** and import `arunak1998/rag_website`.
2. Vercel detects **Vite** automatically (build command `npm run build`, output directory `dist`).
3. Click **Deploy**. No environment variables are needed.

## Re-record the answers

In the backend repo, after `uv run ingest.py`:

```bash
uv run export_demo_data.py
```

Copy the generated `demo.json` into `src/data/` here, then review `src/data/verdicts.js`.
The verdict text is hand-written for the recorded answers.

## Evaluation page (`/eval`)

The **Evaluation** tab opens `/eval`: a step-by-step evaluation of the backend RAG
(extraction → chunking → retrieval → generation → find the culprit) with real results.
Its data is `src/data/eval.json`, written by the backend's `evaluate.py`:

```bash
uv run evaluate.py
```

Then review `src/data/evalGuide.js`: the "Fix" notes quote specific results.
`vercel.json` serves the app for `/eval` so the link works when opened directly.

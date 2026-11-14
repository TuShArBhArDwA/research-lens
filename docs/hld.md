# Research Lens: High-Level Design

An AI research tool that turns an earnings-call transcript or management commentary (PDF, DOCX or TXT) into a structured, evidence-backed analyst summary: tone, confidence, positives, concerns, guidance and growth initiatives. For code-level detail see the [Low-Level Design](lld.md).

## 1. Context

```mermaid
flowchart LR
  A([Analyst]) -->|upload document| UI[Next.js page]
  UI -->|multipart POST /api/analyze| API[Route handler]
  API -->|prompt + document| G[Gemini 2.0 Flash]
  G -->|JSON analysis| API
  API -->|JSON + metadata| UI
```

## 2. Components

| Component | Responsibility |
|---|---|
| Upload page (`src/app/page.js`) | Drag and drop, type check, loading steps, renders the result cards |
| Analyze API (`src/app/api/analyze/route.js`) | Validates the file, extracts or forwards content, prompts Gemini, parses JSON, maps errors |
| Prompt | Strict "only what is explicitly stated" rules and a fixed JSON schema |

## 3. Design choices

| Choice | Reason |
|---|---|
| PDFs sent to Gemini as inline binary (multimodal) | Keeps tables and layout without a PDF parser |
| DOCX text read from `word/document.xml` with JSZip | No heavy Office library |
| Temperature 0.2 | Consistent, factual extraction |
| "Not discussed in transcript" / "Ambiguous in transcript" | Prevents invented numbers |
| Server-side API key | `GEMINI_API_KEY` never reaches the browser |

## 4. Tech

| Item | Choice |
|---|---|
| Framework | Next.js (App Router) + React |
| AI | `@google/generative-ai`, `gemini-2.0-flash` |
| Files | JSZip for DOCX; PDF passed through |
| Limits | 20 MB per file, 100 000 characters of text, 60 s max duration |

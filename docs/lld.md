# Research Lens: Low-Level Design

For the big picture see the [High-Level Design](hld.md).

## 1. API: `POST /api/analyze`

| Check | Response |
|---|---|
| `GEMINI_API_KEY` missing | 500 "Gemini API key not configured" |
| No `file` in form data | 400 |
| File > 20 MB | 400 |
| Unsupported type | 400 "Please upload a .txt, .pdf, or .docx file." |
| Text under 50 characters | 400 "Document appears to be empty or too short" |
| Invalid API key | 401 |
| Rate limit / quota | 429 with the retry time from Gemini (default 60 s) |
| Success | 200 analysis JSON + `_meta` |

## 2. File handling (`getFileContent`)

| Type | Handling |
|---|---|
| `.pdf` | Base64 `inlineData` with `application/pdf` |
| `.docx` | Unzip, read `word/document.xml`, turn `<w:p>` into new lines, strip tags, decode entities |
| `.txt` | UTF-8 text |

## 3. Response schema

```mermaid
classDiagram
  class Analysis {
    metadata: company, period, documentType
    managementTone: classification, evidence[]
    confidenceLevel: level, rationale
    keyPositives: string[]
    keyConcerns: string[]
    forwardGuidance: revenue, margin, capex, otherQuantitative
    capacityUtilization: string
    growthInitiatives: string[]
    _meta: analyzedAt, fileName, fileSize, model
  }
```

| Field | Allowed values |
|---|---|
| `managementTone.classification` | Optimistic, Cautious, Neutral, Pessimistic |
| `confidenceLevel.level` | High, Medium, Low |

## 4. Sequence

```mermaid
sequenceDiagram
  actor A as Analyst
  participant P as page.js
  participant R as route.js
  participant G as Gemini
  A->>P: drop file
  P->>P: check extension / MIME
  P->>R: POST formData(file)
  R->>R: validate key, size, type
  alt PDF
    R->>G: prompt + inline PDF
  else DOCX / TXT
    R->>R: extract text, cap at 100k chars
    R->>G: prompt + document text
  end
  G-->>R: text (temperature 0.2, up to 8192 tokens)
  R->>R: JSON.parse, else read a fenced or brace-delimited JSON block
  R-->>P: analysis + _meta
  P-->>A: tone, confidence, positives, concerns, guidance, initiatives
```

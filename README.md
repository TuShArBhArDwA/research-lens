# Research Lens — Earnings Call Analyzer

Research Lens is an AI-powered internal research tool designed to analyze earnings call transcripts and management commentary. It extracts structured insights, sentiment analysis, and forward guidance to help analysts quickly digest financial narratives.

![Demo Visualization](https://via.placeholder.com/800x450.png?text=Research+Lens+Demo+Placeholder)

## 🚀 Features

- **Document Ingestion**: Supports `.txt`, `.pdf`, and `.docx` file uploads.
- **AI Analysis**: Uses Google Gemini 2.0 Flash for low-latency, high-accuracy extraction.
- **Structured Output**:
  - **Sentiment Analysis**: Tone assessment (Optimistic/Cautious/Neutral/Pessimistic) with confidence scores.
  - **Key Takeaways**: 3-5 key positives and concerns extracted from the text.
  - **Forward Guidance**: Structured outlook for Revenue, Margin, and CapEx.
  - **Growth Initiatives**: Identification of new strategic priorities.
  - **Supporting Quotes**: Direct citations from the document to verify AI claims.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Vanilla CSS (Glassmorphism design).
- **Backend API**: Next.js API Routes (Serverless).
- **AI Model**: Google Gemini 2.0 Flash via Google Generative AI SDK.
- **File Parsing**: `pdf-parse` (PDF), `jszip` (DOCX), raw text processing.
- **Deployment**: Optimized for Vercel/Netlify.

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd research-lens
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env.local` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *Note: You can get a free API key at [aistudio.google.com](https://aistudio.google.com).*

4. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚀 Deployment Guide (Vercel)

This project is optimized for deployment on Vercel.

1. Push your code to a GitHub repository.
2. Log in to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Import your repository.
4. In the **Environment Variables** section, add:
   - Key: `GEMINI_API_KEY`
   - Value: `your_actual_api_key`
6. Click **Deploy**.

## ⚠️ Known Limitations

- **File Size (Vercel)**: The Vercel Free Tier has a **4.5MB payload limit** for serverless function requests. If you deploy this to Vercel, uploading files larger than ~4.5MB will fail with a `413 Payload Too Large` error.
  - **Workaround**: For larger files (up to 20MB), please run the application locally (`npm run dev`) or deploy to a platform with higher limits (e.g., Render, Railway, or a custom VPS).
- **Gemini Free Tier**: The API uses the free tier of Google Gemini.
  - **Rate Limits**: You may encounter `429 Too Many Requests` errors if you analyze multiple large documents in rapid succession. The app handles this by suggesting a retry time.


## 🧠 Design Decisions & Judgment Calls

- **Management Tone Assessment**: The AI is prompted to cite specific reasoning and direct quotes to support its sentiment classification, reducing subjectivity.
- **Handling Vague Guidance**: If specific numbers aren't mentioned, the system returns "Not mentioned in document" rather than hallucinating estimates.
- **Hallucination Prevention**: The system instructions explicitly forbid inferring information not present in the text and require direct quotes for verification.
- **Missing Sections**: The UI gracefully handles missing data fields (e.g., if no specific CapEx guidance is given) by omitting those cards or labeling them clearly.

## 📂 Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/analyze/route.js  # Core analysis logic & prompt
│   │   ├── globals.css           # Styling & design system
│   │   ├── layout.js             # App shell & metadata
│   │   └── page.js               # Main UI (Upload + Results)
├── public/                       # Static assets
├── next.config.mjs               # Next.js configuration
└── package.json                  # Dependencies
```

## 📝 Assignment Requirements Checklist

- [x] **Document Upload**: Supports drag-and-drop for PDF, DOCX, TXT.
- [x] **Research Tool**: Implements "Earnings Call / Management Commentary Summary" (Option B).
- [x] **Structured Output**: Delivers sentiment, positives/concerns, guidance, and growth initiatives.
- [x] **Usability**: Clean, modern UI with clear feedback states and error handling.
- [x] **Deployment Ready**: Standard Next.js setup ready for Vercel with env variable configuration.

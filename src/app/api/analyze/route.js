import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export const maxDuration = 60;

const ANALYSIS_PROMPT = `You are a senior financial research analyst. Analyze the following earnings call transcript or management commentary document.

CRITICAL INSTRUCTIONS:
1. ONLY extract information that is EXPLICITLY stated in the document. Do NOT infer, assume, or hallucinate any information.
2. If a section is not discussed in the document, use "Not discussed in transcript" for that field.
3. For Management Tone, cite direct quotes from the document as evidence to support your classification.
4. Be specific with numbers and metrics when they are mentioned in the document.
5. If guidance is vague in the document, reflect that vagueness — do not make it more specific than stated.
6. Do not generalize. Do not fill missing information. If unclear, label as "Ambiguous in transcript."

Respond with ONLY valid JSON in this exact structure (no markdown, no code blocks, no extra text):

{
  "metadata": {
    "company": "Company name if identifiable, otherwise 'Not identified'",
    "period": "Reporting period (e.g., 'Q3 FY2024') if identifiable, otherwise 'Not identified'",
    "documentType": "Type of document (e.g., 'Earnings Call Transcript', 'Management Discussion', 'Annual Report Commentary')"
  },
  "managementTone": {
    "classification": "One of: Optimistic, Cautious, Neutral, Pessimistic",
    "evidence": [
      "Direct quote 1 from the document supporting your tone classification",
      "Direct quote 2 from the document supporting your tone classification"
    ]
  },
  "confidenceLevel": {
    "level": "One of: High, Medium, Low",
    "rationale": "1-2 line rationale for the confidence level, based only on transcript statements"
  },
  "keyPositives": [
    "3-5 specific positive points mentioned by management, each including a supporting phrase or number from the document"
  ],
  "keyConcerns": [
    "3-5 specific concerns or challenges mentioned, each with supporting detail from the document"
  ],
  "forwardGuidance": {
    "revenue": "Revenue outlook as stated in the document, or 'Not discussed in transcript'",
    "margin": "Margin outlook as stated in the document, or 'Not discussed in transcript'",
    "capex": "CapEx outlook as stated in the document, or 'Not discussed in transcript'",
    "otherQuantitative": "Any other quantitative guidance mentioned (e.g., volume targets, market share goals), or 'Not discussed in transcript'"
  },
  "capacityUtilization": "Exact commentary on capacity utilization trends if mentioned, or 'Not discussed in transcript'",
  "growthInitiatives": [
    "2-3 new growth initiatives or strategic priorities described in the document"
  ]
}
`;

async function getFileContent(file) {
    const fileName = file.name.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());

    console.log(`[ResearchLens] Processing file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);

    // For PDF, we send the raw data to Gemini (multimodal)
    if (fileName.endsWith('.pdf')) {
        return {
            type: 'binary',
            mimeType: 'application/pdf',
            data: buffer.toString('base64')
        };
    }

    // For text-based formats, we extract text
    if (fileName.endsWith('.txt')) {
        return {
            type: 'text',
            content: buffer.toString('utf-8')
        };
    }

    if (fileName.endsWith('.docx')) {
        try {
            const JSZip = (await import('jszip')).default;
            const zip = await JSZip.loadAsync(buffer);
            const docXml = await zip.file('word/document.xml').async('string');
            // Extract text content from XML tags
            const text = docXml
                .replace(/<w:p[^>]*>/g, '\n')
                .replace(/<[^>]+>/g, '')
                .replace(/&amp;/g, '&')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&quot;/g, '"')
                .replace(/&apos;/g, "'")
                .replace(/\n{3,}/g, '\n\n')
                .trim();
            return {
                type: 'text',
                content: text
            };
        } catch (err) {
            console.error('DOCX parsing error:', err);
            throw new Error('Failed to parse DOCX file. Please try uploading as .txt instead.');
        }
    }

    throw new Error('Unsupported file format. Please upload a .txt, .pdf, or .docx file.');
}

export async function POST(request) {
    try {
        // Validate API key
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            return NextResponse.json(
                { error: 'Gemini API key not configured. Please set GEMINI_API_KEY in environment variables.' },
                { status: 500 }
            );
        }

        // Parse multipart form data
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file) {
            return NextResponse.json(
                { error: 'No file uploaded. Please select a document to analyze.' },
                { status: 400 }
            );
        }

        // Increase size limit for multimodal input (20MB)
        if (file.size > 20 * 1024 * 1024) {
            return NextResponse.json(
                { error: 'File too large. Please upload a file smaller than 20MB.' },
                { status: 400 }
            );
        }

        // Get file content (either text or binary base64)
        let fileData;
        try {
            fileData = await getFileContent(file);
        } catch (err) {
            return NextResponse.json(
                { error: err.message },
                { status: 400 }
            );
        }

        // Prepare content for Gemini
        const geminiContentParts = [];

        // Add the prompt first
        geminiContentParts.push({ text: ANALYSIS_PROMPT });

        // Add the file content
        if (fileData.type === 'binary') {
            geminiContentParts.push({
                inlineData: {
                    data: fileData.data,
                    mimeType: fileData.mimeType
                }
            });
            geminiContentParts.push({ text: "\n\nAnalyze the document provided above." });
        } else {
            // Text content
            if (!fileData.content || fileData.content.trim().length < 50) {
                return NextResponse.json(
                    { error: 'Document appears to be empty or too short for meaningful analysis.' },
                    { status: 400 }
                );
            }

            // Truncate very long text if needed (simpler check)
            const maxChars = 100000;
            const textForAnalysis = fileData.content.length > maxChars
                ? fileData.content.substring(0, maxChars) + '\n\n[Document truncated]'
                : fileData.content;

            geminiContentParts.push({ text: "\n\nDOCUMENT TEXT:\n" + textForAnalysis });
        }

        // Call Gemini API
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const result = await model.generateContent({
            contents: [
                {
                    role: 'user',
                    parts: geminiContentParts,
                },
            ],
            generationConfig: {
                temperature: 0.2,
                topP: 0.8,
                maxOutputTokens: 8192,
            },
        });

        const responseText = result.response.text();

        // Parse JSON from response
        let analysis;
        try {
            // Try direct parse first
            analysis = JSON.parse(responseText);
        } catch {
            // Try extracting JSON from markdown code blocks
            const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                analysis = JSON.parse(jsonMatch[1].trim());
            } else {
                // Try finding JSON object in the response
                const braceMatch = responseText.match(/\{[\s\S]*\}/);
                if (braceMatch) {
                    analysis = JSON.parse(braceMatch[0]);
                } else {
                    console.error('Failed parse AI response:', responseText);
                    throw new Error('Failed to parse AI response');
                }
            }
        }

        // Add analysis metadata
        analysis._meta = {
            analyzedAt: new Date().toISOString(),
            fileName: file.name,
            fileSize: file.size,
            model: 'gemini-2.0-flash (multimodal)',
        };

        return NextResponse.json(analysis);

    } catch (err) {
        console.error('Analysis error:', err);

        if (err.message?.includes('API key')) {
            return NextResponse.json(
                { error: 'Invalid Gemini API key. Please check your configuration.' },
                { status: 401 }
            );
        }

        if (err.message?.includes('429') || err.message?.includes('quota') || err.message?.includes('rate')) {
            // Try to extract retry delay from error message
            const match = err.message?.match(/retry in ([0-9.]+)s/);
            const retrySeconds = match ? Math.ceil(parseFloat(match[1])) : 60;

            return NextResponse.json(
                { error: `Gemini API rate limit reached (Free Tier). Please wait ${retrySeconds} seconds and try again.` },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: 'Analysis failed: ' + (err.message || 'Unknown error. Please try again.') },
            { status: 500 }
        );
    }
}

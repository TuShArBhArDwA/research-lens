'use client';

import { useState, useRef, useCallback } from 'react';

export default function Home() {
    const [file, setFile] = useState(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    const ACCEPTED_TYPES = [
        'text/plain',
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const ACCEPTED_EXTENSIONS = ['.txt', '.pdf', '.docx'];

    const isValidFile = (f) => {
        const extension = '.' + f.name.split('.').pop().toLowerCase();
        return ACCEPTED_TYPES.includes(f.type) || ACCEPTED_EXTENSIONS.includes(extension);
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragOver(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && isValidFile(droppedFile)) {
            setFile(droppedFile);
            setError(null);
            setResults(null);
        } else {
            setError('Unsupported file type. Please upload a .txt, .pdf, or .docx file.');
        }
    }, []);

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && isValidFile(selectedFile)) {
            setFile(selectedFile);
            setError(null);
            setResults(null);
        } else if (selectedFile) {
            setError('Unsupported file type. Please upload a .txt, .pdf, or .docx file.');
        }
    };

    const removeFile = () => {
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const analyzeDocument = async () => {
        if (!file) return;
        setIsAnalyzing(true);
        setError(null);
        setResults(null);
        setLoadingStep(0);

        const stepTimers = [
            setTimeout(() => setLoadingStep(1), 1500),
            setTimeout(() => setLoadingStep(2), 4000),
            setTimeout(() => setLoadingStep(3), 7000),
        ];

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/analyze', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Analysis failed. Please try again.');
            }

            setResults(data);
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            stepTimers.forEach(clearTimeout);
            setIsAnalyzing(false);
        }
    };

    const resetAnalysis = () => {
        setFile(null);
        setResults(null);
        setError(null);
        setLoadingStep(0);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const getSentimentEmoji = (tone) => {
        const emojiMap = {
            optimistic: '📈',
            cautious: '⚠️',
            neutral: '➡️',
            pessimistic: '📉',
        };
        return emojiMap[tone?.toLowerCase()] || '📊';
    };

    return (
        <>
            {/* Hero */}
            <section className="hero">
                <div className="hero-badge">
                    <span className="hero-badge-dot" />
                    AI-Powered Research Tool
                </div>
                <h1>
                    Analyze <span>Earnings Calls</span>
                    <br />
                    in Seconds
                </h1>
                <p className="hero-subtitle">
                    Upload an earnings call transcript or management commentary and get structured
                    insights — sentiment analysis, key takeaways, forward guidance, and growth
                    initiatives — all powered by AI.
                </p>
            </section>

            {/* Upload Section */}
            {!results && (
                <section className="upload-section">
                    <div
                        className={`upload-zone ${isDragOver ? 'drag-over' : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <div className="upload-zone-content">
                            <div className="upload-icon">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="17 8 12 3 7 8" />
                                    <line x1="12" y1="3" x2="12" y2="15" />
                                </svg>
                            </div>
                            <div className="upload-title">
                                {isDragOver ? 'Drop your file here' : 'Drag & drop your transcript'}
                            </div>
                            <div className="upload-subtitle">or click to browse files</div>
                            <div className="upload-formats">
                                <span className="format-tag">.txt</span>
                                <span className="format-tag">.pdf</span>
                                <span className="format-tag">.docx</span>
                            </div>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".txt,.pdf,.docx"
                            onChange={handleFileSelect}
                            style={{ display: 'none' }}
                        />
                    </div>

                    {file && (
                        <div className="file-preview">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                            </svg>
                            <span className="file-name">{file.name}</span>
                            <span className="file-size">{formatFileSize(file.size)}</span>
                            <button className="file-remove" onClick={(e) => { e.stopPropagation(); removeFile(); }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>
                    )}

                    {!isAnalyzing && (
                        <div className="analyze-section">
                            <button
                                className="btn-analyze"
                                disabled={!file}
                                onClick={analyzeDocument}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                                Analyze Transcript
                            </button>
                        </div>
                    )}
                </section>
            )}

            {/* Loading State */}
            {isAnalyzing && (
                <div className="loading-overlay">
                    <div className="loading-card">
                        <div className="loading-spinner" />
                        <div className="loading-title">Analyzing your document...</div>
                        <div className="loading-subtitle">This may take 15–30 seconds</div>
                        <div className="loading-steps">
                            {['Extracting text content', 'Analyzing sentiment & tone', 'Identifying key themes', 'Generating structured insights'].map((step, i) => (
                                <div key={i} className={`loading-step ${i < loadingStep ? 'done' : i === loadingStep ? 'active' : ''}`}>
                                    <span className="step-indicator">
                                        {i < loadingStep ? '✓' : ''}
                                    </span>
                                    {step}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="error-card">
                    <div className="error-title">Analysis Failed</div>
                    <div className="error-message">{error}</div>
                    <button className="btn-retry" onClick={analyzeDocument}>Try Again</button>
                </div>
            )}

            {/* Results */}
            {results && (
                <section className="results-section">
                    <div className="results-header">
                        <div className="results-title-group">
                            <h2 className="results-title">Analysis Results</h2>
                            <p className="results-meta">
                                {results.metadata?.company && `${results.metadata.company}`}
                                {results.metadata?.period && ` · ${results.metadata.period}`}
                                {results.metadata?.documentType && ` · ${results.metadata.documentType}`}
                            </p>
                        </div>
                        <button className="btn-new-analysis" onClick={resetAnalysis}>
                            ← New Analysis
                        </button>
                    </div>

                    {/* Metadata Card */}
                    {results.metadata && (
                        <div className="metadata-card">
                            {results.metadata.company && (
                                <div className="metadata-item">
                                    <span className="metadata-label">Company</span>
                                    <span className="metadata-value">{results.metadata.company}</span>
                                </div>
                            )}
                            {results.metadata.period && (
                                <div className="metadata-item">
                                    <span className="metadata-label">Period</span>
                                    <span className="metadata-value">{results.metadata.period}</span>
                                </div>
                            )}
                            {results.metadata.documentType && (
                                <div className="metadata-item">
                                    <span className="metadata-label">Document Type</span>
                                    <span className="metadata-value">{results.metadata.documentType}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Management Tone Card */}
                    {results.managementTone && (
                        <div className="tone-card">
                            <div className="tone-header">
                                <div className="tone-visual">
                                    <div className={`tone-circle ${results.managementTone.classification?.toLowerCase()}`}>
                                        {getSentimentEmoji(results.managementTone.classification)}
                                    </div>
                                    <div>
                                        <div className="tone-label-text">Management Tone</div>
                                        <div className={`tone-classification ${results.managementTone.classification?.toLowerCase()}`}>
                                            {results.managementTone.classification}
                                        </div>
                                    </div>
                                </div>
                                {/* Confidence Level */}
                                {results.confidenceLevel && (
                                    <div className="confidence-block">
                                        <div className="confidence-row">
                                            <span className="confidence-label">Confidence:</span>
                                            <span className={`confidence-badge ${results.confidenceLevel.level?.toLowerCase()}`}>
                                                {results.confidenceLevel.level}
                                            </span>
                                        </div>
                                        {results.confidenceLevel.rationale && (
                                            <p className="confidence-rationale">{results.confidenceLevel.rationale}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                            {/* Evidence Quotes */}
                            {results.managementTone.evidence && results.managementTone.evidence.length > 0 && (
                                <div className="evidence-section">
                                    <div className="evidence-title">Supporting Evidence</div>
                                    {results.managementTone.evidence.map((quote, i) => (
                                        <div key={i} className="evidence-quote">
                                            &ldquo;{quote}&rdquo;
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Key Positives & Concerns */}
                    <div className="cards-grid">
                        {results.keyPositives && results.keyPositives.length > 0 && (
                            <div className="result-card">
                                <div className="card-header">
                                    <div className="card-icon positives">📈</div>
                                    <h3 className="card-title">Key Positives</h3>
                                </div>
                                <ul className="card-list">
                                    {results.keyPositives.map((item, i) => (
                                        <li key={i}>
                                            <span className="list-marker positive" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {results.keyConcerns && results.keyConcerns.length > 0 && (
                            <div className="result-card">
                                <div className="card-header">
                                    <div className="card-icon concerns">⚠️</div>
                                    <h3 className="card-title">Key Concerns / Challenges</h3>
                                </div>
                                <ul className="card-list">
                                    {results.keyConcerns.map((item, i) => (
                                        <li key={i}>
                                            <span className="list-marker concern" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Forward Guidance & Capacity */}
                    <div className="cards-grid">
                        {results.forwardGuidance && (
                            <div className="result-card">
                                <div className="card-header">
                                    <div className="card-icon guidance">🔮</div>
                                    <h3 className="card-title">Forward Guidance</h3>
                                </div>
                                <div className="guidance-grid">
                                    {results.forwardGuidance.revenue && (
                                        <div className="guidance-item">
                                            <div className="guidance-label">Revenue Outlook</div>
                                            <div className="guidance-value">{results.forwardGuidance.revenue}</div>
                                        </div>
                                    )}
                                    {results.forwardGuidance.margin && (
                                        <div className="guidance-item">
                                            <div className="guidance-label">Margin Outlook</div>
                                            <div className="guidance-value">{results.forwardGuidance.margin}</div>
                                        </div>
                                    )}
                                    {results.forwardGuidance.capex && (
                                        <div className="guidance-item">
                                            <div className="guidance-label">CapEx Outlook</div>
                                            <div className="guidance-value">{results.forwardGuidance.capex}</div>
                                        </div>
                                    )}
                                    {results.forwardGuidance.otherQuantitative && (
                                        <div className="guidance-item">
                                            <div className="guidance-label">Other Quantitative Guidance</div>
                                            <div className="guidance-value">{results.forwardGuidance.otherQuantitative}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {results.capacityUtilization && (
                            <div className="result-card">
                                <div className="card-header">
                                    <div className="card-icon capacity">⚙️</div>
                                    <h3 className="card-title">Capacity Utilization Trends</h3>
                                </div>
                                <p className="capacity-text">{results.capacityUtilization}</p>
                            </div>
                        )}
                    </div>

                    {/* Growth Initiatives */}
                    {results.growthInitiatives && results.growthInitiatives.length > 0 && (
                        <div className="result-card" style={{ marginBottom: '24px' }}>
                            <div className="card-header">
                                <div className="card-icon growth">🚀</div>
                                <h3 className="card-title">New Growth Initiatives</h3>
                            </div>
                            <ul className="card-list">
                                {results.growthInitiatives.map((item, i) => (
                                    <li key={i}>
                                        <span className="list-marker initiative" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>
            )}
        </>
    );
}

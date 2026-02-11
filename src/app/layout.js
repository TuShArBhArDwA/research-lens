import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'ResearchLens — Earnings Call Analyzer',
    description: 'AI-powered research tool for analyzing earnings calls and management commentary. Upload transcripts and get structured insights instantly.',
    keywords: 'earnings call, financial analysis, AI research tool, management commentary, sentiment analysis',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <div className="app-container">
                    <nav className="navbar">
                        <div className="nav-content">
                            <div className="logo">
                                <div className="logo-icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <span className="logo-text">ResearchLens</span>
                            </div>
                            <div className="nav-badge">Earnings Call Analyzer</div>
                        </div>
                    </nav>
                    <main className="main-content">
                        {children}
                    </main>
                </div>
            </body>
        </html>
    );
}

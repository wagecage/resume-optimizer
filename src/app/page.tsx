'use client';

import { useState, useCallback, useRef } from 'react';
import { analyzeResume, AnalysisResult } from '../lib/analyzer';
import { parseFile, isValidFileType } from '../lib/fileParser';

export default function Home() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    setError('');

    if (!isValidFileType(file.name)) {
      setError('Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      return;
    }

    setResumeFile(file);

    try {
      const text = await parseFile(file);
      setResumeText(text);
    } catch (err) {
      setError('Failed to parse file. Please try a different format.');
      setResumeFile(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const removeFile = useCallback(() => {
    setResumeFile(null);
    setResumeText('');
    setResults(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!resumeText || !jobDescription.trim()) {
      setError('Please upload a resume and enter a job description.');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    // Simulate processing time for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const analysisResults = analyzeResume(resumeText, jobDescription);
      setResults(analysisResults);

      // Scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [resumeText, jobDescription]);

  const scrollToApp = () => {
    document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      {/* Navigation */}
      <nav className="navbar">
        <div className="navbar-content">
          <a href="/" className="logo">Resume<span>AI</span></a>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#app-section">Optimize Now</a>
            <a href="#" className="btn btn-secondary">Get Started</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Land More Interviews with an ATS-Optimized Resume</h1>
          <p>
            Our AI analyzes your resume against job postings to identify missing keywords,
            formatting issues, and optimization opportunities. Beat the bots, impress the humans.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={scrollToApp} className="btn btn-primary">
              Analyze My Resume
            </button>
            <a href="#features" className="btn btn-outline">
              Learn More
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <div className="stat-number">75%</div>
              <div className="stat-label">of resumes rejected by ATS</div>
            </div>
            <div className="stat">
              <div className="stat-number">6 sec</div>
              <div className="stat-label">avg time recruiters spend</div>
            </div>
            <div className="stat">
              <div className="stat-number">3x</div>
              <div className="stat-label">more interviews with optimization</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="features-content">
          <h2>Powerful Features to Boost Your Job Search</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>ATS Compatibility Score</h3>
              <p>Get an instant score showing how well your resume will perform with Applicant Tracking Systems used by 99% of Fortune 500 companies.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Keyword Analysis</h3>
              <p>Identify crucial keywords from job postings that are missing from your resume. Match the language employers are looking for.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Instant Feedback</h3>
              <p>Receive actionable suggestions in seconds. No waiting, no subscriptions required for basic analysis.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h3>Format Checker</h3>
              <p>Detect formatting issues that cause ATS systems to misread or reject your resume entirely.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Job-Specific Optimization</h3>
              <p>Tailor your resume for each application by analyzing against specific job descriptions.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Private & Secure</h3>
              <p>Your resume is processed locally in your browser. We never store or share your personal data.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main App Section */}
      <section id="app-section" className="app-section">
        <div className="app-container">
          <h2>Optimize Your Resume Now</h2>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#dc2626',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <div className="app-grid">
            {/* Resume Upload */}
            <div className="upload-card">
              <h3>📄 Upload Your Resume</h3>
              <div
                className={`upload-zone ${isDragOver ? 'drag-over' : ''} ${resumeFile ? 'has-file' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileInput}
                  style={{ display: 'none' }}
                />
                <div className="upload-icon">
                  {resumeFile ? '✅' : '📁'}
                </div>
                <p>
                  {resumeFile
                    ? 'File uploaded successfully!'
                    : 'Drag & drop your resume here'}
                </p>
                <small>
                  {resumeFile
                    ? 'Click to change file'
                    : 'or click to browse (PDF, DOCX, TXT)'}
                </small>
              </div>
              {resumeFile && (
                <div className="file-name">
                  <span>📎 {resumeFile.name}</span>
                  <button className="remove-file" onClick={(e) => { e.stopPropagation(); removeFile(); }}>
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* Job Description */}
            <div className="job-card">
              <h3>💼 Paste Job Description</h3>
              <textarea
                className="job-textarea"
                placeholder="Paste the full job description here...

Example:
We are looking for a Senior Software Engineer with 5+ years of experience in React, Node.js, and AWS. The ideal candidate will have strong problem-solving skills, experience with agile methodologies, and excellent communication abilities..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Analyze Button */}
          <div className="analyze-section">
            <button
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={!resumeFile || !jobDescription.trim() || isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <span className="spinner"></span>
                  Analyzing...
                </>
              ) : (
                <>
                  🚀 Analyze My Resume
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Results Section */}
      {results && (
        <section ref={resultsRef} className="results-section fade-in">
          <div className="results-container">
            <h2>Analysis Results</h2>

            {/* Score Card */}
            <div className="score-card">
              <div className={`score-circle ${results.grade}`}>
                <span className="score-number">{results.score}</span>
                <span className="score-label">/ 100</span>
              </div>
              <div className={`score-grade ${results.grade}`}>
                {results.grade === 'excellent' && '🌟 Excellent Match!'}
                {results.grade === 'good' && '👍 Good Match'}
                {results.grade === 'fair' && '⚠️ Fair - Needs Improvement'}
                {results.grade === 'poor' && '❌ Poor Match - Major Updates Needed'}
              </div>

              {/* Sub-scores */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '2rem',
                marginTop: '2rem',
                maxWidth: '600px',
                margin: '2rem auto 0'
              }}>
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.7, marginBottom: '0.5rem' }}>Skills Match</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{results.skillsMatch}%</div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${results.skillsMatch >= 70 ? 'high' : results.skillsMatch >= 40 ? 'medium' : 'low'}`}
                      style={{ width: `${results.skillsMatch}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.7, marginBottom: '0.5rem' }}>Experience</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{results.experienceMatch}%</div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${results.experienceMatch >= 70 ? 'high' : results.experienceMatch >= 40 ? 'medium' : 'low'}`}
                      style={{ width: `${results.experienceMatch}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.7, marginBottom: '0.5rem' }}>Education</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{results.educationMatch}%</div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${results.educationMatch >= 70 ? 'high' : results.educationMatch >= 40 ? 'medium' : 'low'}`}
                      style={{ width: `${results.educationMatch}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Results Grid */}
            <div className="results-grid">
              {/* Keywords Found */}
              <div className="result-card">
                <h3>
                  <span className="result-card-icon green">✓</span>
                  Keywords Found ({results.keywordsFound.length})
                </h3>
                <div className="keywords-list">
                  {results.keywordsFound.length > 0 ? (
                    results.keywordsFound.map((keyword, i) => (
                      <span key={i} className="keyword found">{keyword}</span>
                    ))
                  ) : (
                    <p style={{ color: 'var(--gray-500)' }}>No matching keywords found</p>
                  )}
                </div>
              </div>

              {/* Keywords Missing */}
              <div className="result-card">
                <h3>
                  <span className="result-card-icon red">!</span>
                  Missing Keywords ({results.keywordsMissing.length})
                </h3>
                <div className="keywords-list">
                  {results.keywordsMissing.length > 0 ? (
                    results.keywordsMissing.map((keyword, i) => (
                      <span key={i} className="keyword missing">{keyword}</span>
                    ))
                  ) : (
                    <p style={{ color: 'var(--secondary)' }}>Great! No critical keywords missing</p>
                  )}
                </div>
              </div>

              {/* Formatting Issues */}
              <div className="result-card">
                <h3>
                  <span className="result-card-icon yellow">⚠</span>
                  Formatting Issues ({results.formattingIssues.length})
                </h3>
                <ul className="issues-list">
                  {results.formattingIssues.length > 0 ? (
                    results.formattingIssues.map((issue, i) => (
                      <li key={i}>
                        <span className={`issue-icon ${issue.type === 'error' ? 'error' : 'warning'}`}>
                          {issue.type === 'error' ? '✕' : '!'}
                        </span>
                        <span>{issue.message}</span>
                      </li>
                    ))
                  ) : (
                    <li>
                      <span className="issue-icon success">✓</span>
                      <span>No formatting issues detected!</span>
                    </li>
                  )}
                </ul>
              </div>

              {/* Suggestions */}
              <div className="result-card">
                <h3>
                  <span className="result-card-icon blue">💡</span>
                  Optimization Suggestions
                </h3>
                <ul className="suggestions-list">
                  {results.suggestions.map((suggestion, i) => (
                    <li key={i}>
                      <div className="suggestion-title">{suggestion.title}</div>
                      <div className="suggestion-text">{suggestion.description}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Call to Action */}
            <div style={{
              textAlign: 'center',
              marginTop: '3rem',
              padding: '2rem',
              background: 'var(--gray-50)',
              borderRadius: '16px'
            }}>
              <h3 style={{ marginBottom: '1rem' }}>Ready to improve your resume?</h3>
              <p style={{ color: 'var(--gray-600)', marginBottom: '1.5rem' }}>
                Make the suggested changes and analyze again to see your improved score.
              </p>
              <button onClick={scrollToApp} className="btn btn-secondary">
                Analyze Again
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <p><strong>ResumeAI</strong> - AI-Powered Resume Optimization</p>
          <p>Built for job seekers who want to stand out. Your data stays private.</p>
          <p style={{ marginTop: '1rem', fontSize: '0.875rem' }}>
            © 2024 ResumeAI. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

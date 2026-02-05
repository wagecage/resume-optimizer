# ResumeAI - AI-Powered Resume Optimizer

A SaaS tool that uses AI to analyze and optimize resumes for ATS (Applicant Tracking System) compatibility and specific job postings.

## Features

- **ATS Compatibility Score**: Get a 0-100 score showing how well your resume will perform with ATS systems
- **Keyword Analysis**: Identify matching and missing keywords from job postings
- **Formatting Checker**: Detect issues that cause ATS systems to misread resumes
- **Optimization Suggestions**: Actionable tips to improve your resume
- **Privacy-First**: All processing happens in your browser - no data is stored

## Tech Stack

- **Framework**: Next.js 14 with React 18
- **Styling**: Custom CSS with CSS Variables
- **File Parsing**: pdf.js for PDFs, mammoth for DOCX
- **Analysis**: Client-side AI/algorithm for resume analysis
- **Deployment**: Static export for GitHub Pages or Vercel

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd projects/resume-optimizer

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
# Build static export
npm run build

# The output will be in the 'out' directory
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Deploy automatically

### GitHub Pages

1. Build the project: `npm run build`
2. The static files in `/out` can be deployed to GitHub Pages
3. Update `next.config.js` with your base path if needed

## Project Structure

```
resume-optimizer/
├── src/
│   ├── app/
│   │   ├── layout.tsx      # Root layout
│   │   ├── page.tsx        # Main page component
│   │   └── globals.css     # Global styles
│   └── lib/
│       ├── analyzer.ts     # Resume analysis engine
│       └── fileParser.ts   # PDF/DOCX parsing utilities
├── public/                  # Static assets
├── package.json
├── next.config.js
└── tsconfig.json
```

## How It Works

1. **Upload Resume**: Drag & drop or browse for PDF, DOCX, or TXT files
2. **Paste Job Description**: Copy the full job posting into the text area
3. **Analyze**: Click to run the AI analysis
4. **Review Results**: See your score, matching/missing keywords, and suggestions

## License

MIT

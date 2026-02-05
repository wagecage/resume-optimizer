// Resume Analysis Engine
// This module provides client-side analysis of resumes against job postings

export interface AnalysisResult {
  score: number;
  grade: 'excellent' | 'good' | 'fair' | 'poor';
  keywordsFound: string[];
  keywordsMissing: string[];
  formattingIssues: FormattingIssue[];
  suggestions: Suggestion[];
  skillsMatch: number;
  experienceMatch: number;
  educationMatch: number;
}

export interface FormattingIssue {
  type: 'warning' | 'error';
  message: string;
}

export interface Suggestion {
  title: string;
  description: string;
}

// Common ATS-unfriendly patterns
const ATS_ISSUES = {
  tables: /\|.*\|.*\|/g,
  headers: /(header|footer)/gi,
  images: /(image|photo|picture|logo)/gi,
  specialChars: /[^\x00-\x7F]/g,
  multipleColumns: /(column|sidebar)/gi,
};

// Common technical skills by category
const SKILL_CATEGORIES = {
  programming: ['javascript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go', 'rust', 'typescript', 'scala', 'r'],
  frameworks: ['react', 'angular', 'vue', 'node', 'express', 'django', 'flask', 'spring', 'rails', 'laravel', '.net', 'next.js', 'nuxt'],
  databases: ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'oracle', 'dynamodb', 'cassandra', 'elasticsearch'],
  cloud: ['aws', 'azure', 'gcp', 'google cloud', 'kubernetes', 'docker', 'terraform', 'jenkins', 'ci/cd'],
  dataScience: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit-learn', 'data analysis'],
  softSkills: ['leadership', 'communication', 'teamwork', 'problem-solving', 'analytical', 'creative', 'detail-oriented', 'organized'],
  tools: ['git', 'jira', 'confluence', 'slack', 'figma', 'sketch', 'photoshop', 'excel', 'tableau', 'power bi'],
};

// Common action verbs for strong resumes
const ACTION_VERBS = [
  'achieved', 'improved', 'developed', 'managed', 'created', 'designed', 'implemented',
  'increased', 'decreased', 'reduced', 'led', 'coordinated', 'analyzed', 'established',
  'delivered', 'launched', 'generated', 'streamlined', 'optimized', 'built', 'automated'
];

// Education keywords
const EDUCATION_KEYWORDS = [
  'bachelor', 'master', 'phd', 'doctorate', 'degree', 'university', 'college',
  'certification', 'certified', 'diploma', 'bs', 'ba', 'ms', 'mba', 'associate'
];

// Experience indicators
const EXPERIENCE_KEYWORDS = [
  'years', 'experience', 'senior', 'junior', 'lead', 'manager', 'director',
  'intern', 'entry-level', 'mid-level', 'staff', 'principal', 'architect'
];

export function extractKeywords(text: string): string[] {
  const words = text.toLowerCase()
    .replace(/[^\w\s.-]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);

  const keywords: Set<string> = new Set();

  // Extract skills from all categories
  Object.values(SKILL_CATEGORIES).flat().forEach(skill => {
    if (text.toLowerCase().includes(skill.toLowerCase())) {
      keywords.add(skill);
    }
  });

  // Extract multi-word phrases (2-3 words)
  const cleanText = text.toLowerCase().replace(/[^\w\s]/g, ' ');
  const wordList = cleanText.split(/\s+/);

  for (let i = 0; i < wordList.length - 1; i++) {
    const twoWord = `${wordList[i]} ${wordList[i + 1]}`;
    const threeWord = i < wordList.length - 2 ? `${wordList[i]} ${wordList[i + 1]} ${wordList[i + 2]}` : '';

    // Check if multi-word phrases match known skills
    Object.values(SKILL_CATEGORIES).flat().forEach(skill => {
      if (skill.includes(' ') && (twoWord.includes(skill) || threeWord.includes(skill))) {
        keywords.add(skill);
      }
    });
  }

  // Add individual relevant words (nouns that appear frequently in job postings)
  const relevantPatterns = [
    /\b(agile|scrum|kanban)\b/gi,
    /\b(api|rest|graphql|soap)\b/gi,
    /\b(frontend|backend|fullstack|full-stack)\b/gi,
    /\b(devops|sre|platform)\b/gi,
    /\b(security|compliance|gdpr)\b/gi,
    /\b(remote|hybrid|onsite)\b/gi,
  ];

  relevantPatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach(match => keywords.add(match.toLowerCase()));
    }
  });

  return Array.from(keywords);
}

export function analyzeResume(resumeText: string, jobDescription: string): AnalysisResult {
  const resumeLower = resumeText.toLowerCase();
  const jobLower = jobDescription.toLowerCase();

  // Extract keywords from job description
  const jobKeywords = extractKeywords(jobDescription);

  // Find which keywords are present in resume
  const keywordsFound: string[] = [];
  const keywordsMissing: string[] = [];

  jobKeywords.forEach(keyword => {
    if (resumeLower.includes(keyword.toLowerCase())) {
      keywordsFound.push(keyword);
    } else {
      keywordsMissing.push(keyword);
    }
  });

  // Analyze formatting issues
  const formattingIssues: FormattingIssue[] = [];

  // Check for common ATS issues
  if (resumeText.length < 200) {
    formattingIssues.push({
      type: 'error',
      message: 'Resume appears too short. Consider adding more detail about your experience.'
    });
  }

  if (resumeText.length > 10000) {
    formattingIssues.push({
      type: 'warning',
      message: 'Resume may be too long. Consider condensing to 1-2 pages.'
    });
  }

  // Check for contact information
  const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(resumeText);
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeText);

  if (!hasEmail) {
    formattingIssues.push({
      type: 'error',
      message: 'No email address detected. Ensure your contact information is clearly visible.'
    });
  }

  if (!hasPhone) {
    formattingIssues.push({
      type: 'warning',
      message: 'No phone number detected. Consider adding contact number.'
    });
  }

  // Check for action verbs
  const actionVerbCount = ACTION_VERBS.filter(verb =>
    resumeLower.includes(verb)
  ).length;

  if (actionVerbCount < 3) {
    formattingIssues.push({
      type: 'warning',
      message: 'Consider using more action verbs (achieved, implemented, developed, etc.) to strengthen your descriptions.'
    });
  }

  // Check for quantifiable achievements
  const hasNumbers = /\d+%|\$\d+|\d+\s*(users|customers|clients|projects|team|people)/i.test(resumeText);
  if (!hasNumbers) {
    formattingIssues.push({
      type: 'warning',
      message: 'Add quantifiable achievements (e.g., "increased sales by 25%", "managed team of 10").'
    });
  }

  // Check for special characters that might cause ATS issues
  const specialCharCount = (resumeText.match(/[^\x00-\x7F]/g) || []).length;
  if (specialCharCount > 10) {
    formattingIssues.push({
      type: 'warning',
      message: 'Contains special characters that some ATS systems may not parse correctly.'
    });
  }

  // Calculate match scores
  const skillsMatch = jobKeywords.length > 0
    ? Math.round((keywordsFound.length / jobKeywords.length) * 100)
    : 50;

  // Check education match
  const jobEducation = EDUCATION_KEYWORDS.filter(kw => jobLower.includes(kw));
  const resumeEducation = EDUCATION_KEYWORDS.filter(kw => resumeLower.includes(kw));
  const educationMatch = jobEducation.length > 0
    ? Math.round((resumeEducation.filter(e => jobEducation.includes(e)).length / jobEducation.length) * 100)
    : 70;

  // Check experience level match
  const jobExperience = EXPERIENCE_KEYWORDS.filter(kw => jobLower.includes(kw));
  const resumeExperience = EXPERIENCE_KEYWORDS.filter(kw => resumeLower.includes(kw));
  const experienceMatch = jobExperience.length > 0
    ? Math.round((resumeExperience.filter(e => jobExperience.includes(e)).length / Math.max(jobExperience.length, 1)) * 100)
    : 65;

  // Calculate overall score
  const keywordScore = skillsMatch;
  const formatScore = Math.max(0, 100 - (formattingIssues.filter(i => i.type === 'error').length * 15) - (formattingIssues.filter(i => i.type === 'warning').length * 5));
  const overallScore = Math.round((keywordScore * 0.5) + (formatScore * 0.2) + (educationMatch * 0.15) + (experienceMatch * 0.15));

  // Determine grade
  let grade: 'excellent' | 'good' | 'fair' | 'poor';
  if (overallScore >= 80) grade = 'excellent';
  else if (overallScore >= 60) grade = 'good';
  else if (overallScore >= 40) grade = 'fair';
  else grade = 'poor';

  // Generate suggestions
  const suggestions: Suggestion[] = [];

  if (keywordsMissing.length > 0) {
    suggestions.push({
      title: 'Add Missing Keywords',
      description: `Consider incorporating these keywords from the job posting: ${keywordsMissing.slice(0, 5).join(', ')}${keywordsMissing.length > 5 ? '...' : ''}`
    });
  }

  if (skillsMatch < 50) {
    suggestions.push({
      title: 'Tailor Your Skills Section',
      description: 'Your resume mentions few skills from the job posting. Review the required skills and add relevant ones you possess.'
    });
  }

  if (!hasNumbers) {
    suggestions.push({
      title: 'Quantify Your Achievements',
      description: 'Add metrics and numbers to your accomplishments. Instead of "improved performance", write "improved performance by 30%".'
    });
  }

  if (actionVerbCount < 5) {
    suggestions.push({
      title: 'Use Strong Action Verbs',
      description: 'Start bullet points with impactful verbs like: achieved, developed, implemented, managed, led, created, designed.'
    });
  }

  if (resumeText.length < 500) {
    suggestions.push({
      title: 'Expand Your Content',
      description: 'Your resume seems brief. Add more details about your responsibilities, achievements, and relevant projects.'
    });
  }

  // Add general best practices
  suggestions.push({
    title: 'Customize for Each Application',
    description: 'Tailor your resume for each job by highlighting the most relevant experience and using similar language to the job posting.'
  });

  return {
    score: Math.min(100, Math.max(0, overallScore)),
    grade,
    keywordsFound,
    keywordsMissing,
    formattingIssues,
    suggestions: suggestions.slice(0, 6),
    skillsMatch: Math.min(100, skillsMatch),
    experienceMatch: Math.min(100, experienceMatch),
    educationMatch: Math.min(100, educationMatch),
  };
}

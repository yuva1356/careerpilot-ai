import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ArrowRight, 
  Loader2, 
  Layers, 
  Target, 
  Building2, 
  Award, 
  Copy, 
  Check, 
  RefreshCw,
  Clock,
  ShieldCheck,
  AlertCircle,
  X
} from 'lucide-react';
import { resumeService } from '../../services/resumeService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

const SAMPLE_RESUME = `Alex Mercer
Email: alex.mercer@example.com | Phone: +91-9876543210 | linkedin.com/in/alexmercer | github.com/alexmercer

EDUCATION
Bachelor of Technology in Computer Science and Engineering
Indian Institute of Technology, Delhi | Graduation: May 2026 | CGPA: 9.1 / 10.0

TECHNICAL SKILLS
Languages: Python, JavaScript, TypeScript, C++, Java, SQL
Frameworks & Tools: FastAPI, React, Node.js, Express, Docker, AWS, Git, CI/CD
Databases: PostgreSQL, MongoDB, Redis
Core Concepts: Data Structures, Algorithms, System Design, REST API, Microservices

WORK EXPERIENCE
Software Engineering Intern | CloudScale Technologies | May 2025 - July 2025
- Architected 8+ RESTful microservices using FastAPI and PostgreSQL, decreasing average API response latency by 38%.
- Designed asynchronous task queue with Redis and Celery processing 45,000+ background jobs daily.
- Configured automated CI/CD deployment workflows with GitHub Actions, cutting staging release time from 40 mins to 8 mins.

PROJECTS
CareerPilot AI - Placement Preparation Platform
- Engineered full-stack recruitment prep portal using React and FastAPI, serving 1,200+ active candidates.
- Integrated automated ATS scoring algorithm with custom regex analyzers achieving 94% parsing accuracy.
- Spearheaded development team of 4 engineers, delivering MVP 2 weeks ahead of scheduled campus placement deadline.

ACHIEVEMENTS
- LeetCode Knight: Top 4% globally with 550+ algorithmic questions solved
- AWS Certified Cloud Practitioner`;

export const ResumeAnalyzerPage = () => {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'paste'
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [targetRole, setTargetRole] = useState('Software Development Engineer');
  const [targetCompany, setTargetCompany] = useState('Google');
  const [isDragging, setIsDragging] = useState(false);
  
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    loadLatest();
  }, []);

  const loadLatest = async () => {
    try {
      const data = await resumeService.getLatestAnalysis();
      if (data) {
        setAnalysis(data);
      }
    } catch (err) {
      console.error('Failed to load latest analysis:', err);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const validTypes = ['application/pdf', 'text/plain'];
      const ext = droppedFile.name.split('.').pop().toLowerCase();
      if (validTypes.includes(droppedFile.type) || ['pdf', 'txt'].includes(ext)) {
        setFile(droppedFile);
        setError(null);
      } else {
        setError('Please upload a PDF (.pdf) or Plain Text (.txt) file.');
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleAnalyze = async () => {
    setError(null);
    try {
      setLoading(true);
      let result;
      if (activeTab === 'upload') {
        if (!file) {
          setError('Please select a PDF or TXT resume file to upload.');
          setLoading(false);
          return;
        }
        result = await resumeService.uploadResumeFile(file, targetRole, targetCompany);
      } else {
        if (!rawText.trim() || rawText.trim().length < 50) {
          setError('Please paste resume text with at least 50 characters.');
          setLoading(false);
          return;
        }
        result = await resumeService.analyzeResumeText({
          raw_text: rawText,
          target_role: targetRole,
          target_company: targetCompany
        });
      }
      setAnalysis(result);
    } catch (err) {
      console.error('Analysis failed:', err);
      setError(err.response?.data?.detail || 'Failed to analyze resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getMetricBadge = (status) => {
    switch (status) {
      case 'pass':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'warning':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      default:
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 60) return 'text-teal-500 border-teal-500/30 bg-teal-500/10';
    return 'text-amber-500 border-amber-500/30 bg-amber-500/10';
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-500/10 via-slate-100 dark:via-dark-card to-emerald-500/10 border border-slate-200 dark:border-dark-border p-6 lg:p-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-semibold mb-3 border border-teal-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            Recruiter-Grade ATS Engine
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            AI Resume Analyzer
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Audit your resume against screening algorithms. Discover missing role keywords, measure impact density, 
            and transform passive bullet points into high-impact metrics using Google’s XYZ formula.
          </p>
        </div>
      </div>

      {/* Input / Upload Section */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-dark-border pb-4 mb-6 gap-3">
          {/* Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                activeTab === 'upload'
                  ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Upload PDF / TXT
            </button>
            <button
              onClick={() => setActiveTab('paste')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                activeTab === 'paste'
                  ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Paste Resume Text
            </button>
          </div>

          {activeTab === 'paste' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRawText(SAMPLE_RESUME)}
              className="text-xs gap-1.5 self-start sm:self-auto"
            >
              <FileText className="w-3.5 h-3.5" />
              Load Sample SDE Resume
            </Button>
          )}
        </div>

        {/* Target Role & Company Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Role Alignment
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Software Development Engineer, Frontend Dev"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-dark-border bg-slate-50 dark:bg-dark-surface text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Dream Company
            </label>
            <input
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              placeholder="e.g. Google, Amazon, Microsoft"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-dark-border bg-slate-50 dark:bg-dark-surface text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>
        </div>

        {/* Tab 1: File Upload */}
        {activeTab === 'upload' ? (
          <div>
            {/* Hidden native input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Clickable and Draggable Dropzone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-teal-500 bg-teal-500/10 ring-2 ring-teal-500/20'
                  : 'border-slate-300 dark:border-dark-border hover:border-teal-500/60 bg-slate-50/50 dark:bg-dark-surface/40 hover:bg-slate-100/50 dark:hover:bg-dark-surface/80'
              }`}
            >
              <div className="w-14 h-14 mx-auto mb-3.5 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 dark:text-teal-400">
                <Upload className="w-7 h-7" />
              </div>
              
              <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                {file ? 'Click to change file or drop new file' : 'Click to browse, or drag & drop your resume here'}
              </p>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Supported formats: PDF (.pdf) or Plain Text (.txt) • Maximum file size: 5MB
              </p>

              {file ? (
                <div 
                  onClick={(e) => e.stopPropagation()} 
                  className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-semibold"
                >
                  <FileText className="w-4 h-4 text-teal-500 flex-shrink-0" />
                  <span className="truncate max-w-[200px] sm:max-w-xs">{file.name}</span>
                  <span className="text-[11px] opacity-75 font-normal">({formatFileSize(file.size)})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="ml-1 p-0.5 rounded-full hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 transition-colors"
                    title="Remove file"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="cursor-pointer"
                >
                  Select Resume File
                </Button>
              )}
            </div>
          </div>
        ) : (
          /* Tab 2: Raw Text Area */
          <div>
            <textarea
              rows={9}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your full resume text here (including Contact, Education, Projects, Skills, and Experience sections)..."
              className="w-full p-4 text-xs font-mono rounded-xl border border-slate-300 dark:border-dark-border bg-slate-50 dark:bg-dark-surface text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-y"
            />
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="mt-6 flex justify-end">
          <Button
            size="md"
            variant="primary"
            onClick={handleAnalyze}
            disabled={loading}
            className="gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Parsing & Evaluating ATS Factors...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze Resume Now
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-8 animate-fade-in">
          {/* Top Score Overview */}
          <Card className="p-8 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6 text-center md:text-left">
                <div className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center shadow-inner ${getScoreColor(analysis.overall_score)}`}>
                  <span className="text-4xl font-black">{analysis.overall_score}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">ATS Score</span>
                </div>

                <div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getScoreColor(analysis.overall_score)}`}>
                    {analysis.tier}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                    Resume ATS Audit Complete
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Analyzed for <strong className="text-slate-800 dark:text-slate-200">{analysis.target_role || targetRole}</strong> at{' '}
                    <strong className="text-slate-800 dark:text-slate-200">{analysis.target_company || targetCompany}</strong> • {analysis.word_count} words
                  </p>
                </div>
              </div>

              <div className="text-right hidden lg:block">
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Document Profile</span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">{analysis.file_name}</span>
              </div>
            </div>
          </Card>

          {/* 5 ATS Dimension Metrics */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">ATS Dimension Evaluation</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analysis.metrics.map((m, idx) => (
                <Card key={idx} className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{m.name}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getMetricBadge(m.status)}`}>
                        {m.status}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1 mb-3">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">{m.score}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">/ 100</span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {m.feedback}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Extracted Skills & Missing Keywords Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Extracted Skills */}
            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                Recognized Technical Competencies ({analysis.extracted_skills?.length || 0})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                These keywords were parsed successfully by the ATS parser:
              </p>
              <div className="flex flex-wrap gap-2">
                {(analysis.extracted_skills || []).map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Card>

            {/* Missing Critical Keywords */}
            <Card className="p-6 border-amber-500/20 bg-amber-500/[0.02]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Missing High-Priority Keywords
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Screening algorithms for {analysis.target_role || targetRole} look for these missing terms:
              </p>
              <div className="flex flex-wrap gap-2">
                {(analysis.missing_critical_keywords || []).map((kw, kIdx) => (
                  <span
                    key={kIdx}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                  >
                    + {kw}
                  </span>
                ))}
              </div>
            </Card>
          </div>

          {/* Google XYZ Formula Rewriter Comparison */}
          <div>
            <div className="mb-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 text-[11px] font-semibold mb-1">
                <Sparkles className="w-3 h-3" />
                Google XYZ Formula: "Accomplished [X] as measured by [Y], by doing [Z]"
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                High-Impact Bullet Point Rewriter
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compare passive descriptive statements with quantified, outcome-driven bullet points
              </p>
            </div>

            <div className="space-y-4">
              {(analysis.bullet_improvements || []).map((item, bIdx) => (
                <Card key={bIdx} className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Before */}
                    <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/20 text-xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 block mb-1">
                        Weak / Passive Original:
                      </span>
                      <p className="text-slate-600 dark:text-slate-400 italic">"{item.original_text}"</p>
                    </div>

                    {/* After */}
                    <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs relative group">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          High-Impact Transformation (XYZ Formula):
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(item.improved_text, bIdx)}
                          className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 text-[11px]"
                          title="Copy to clipboard"
                        >
                          {copiedIndex === bIdx ? (
                            <span className="text-emerald-500 flex items-center gap-1">
                              <Check className="w-3 h-3" /> Copied
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Copy className="w-3 h-3" /> Copy
                            </span>
                          )}
                        </button>
                      </div>
                      <p className="text-slate-900 dark:text-white font-semibold leading-relaxed">
                        "{item.improved_text}"
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-dark-border">
                    <strong className="text-slate-800 dark:text-slate-200">Why this works:</strong> {item.rationale}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          {/* Actionable Recommendations */}
          <Card className="p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-teal-500" />
              Strategic Optimization Checklist
            </h3>
            <div className="space-y-2.5">
              {(analysis.key_recommendations || []).map((rec, rIdx) => (
                <div key={rIdx} className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <span className="w-5 h-5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                    {rIdx + 1}
                  </span>
                  <span className="leading-relaxed text-slate-900 dark:text-white font-medium">{rec}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

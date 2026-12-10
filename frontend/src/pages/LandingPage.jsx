import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Compass, 
  Sparkles, 
  ArrowRight, 
  Activity, 
  Database, 
  Server, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Building2,
  TrendingUp,
  Award,
  BookOpen,
  FileText,
  Bot
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import api from '../services/api';

export const LandingPage = () => {
  const [healthData, setHealthData] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [healthError, setHealthError] = useState(null);
  const [pingLatency, setPingLatency] = useState(null);

  const fetchHealth = async () => {
    setLoadingHealth(true);
    setHealthError(null);
    const start = performance.now();
    try {
      const res = await api.get('/health');
      const latency = Math.round(performance.now() - start);
      setHealthData(res.data);
      setPingLatency(latency);
    } catch (err) {
      setHealthError(err.message || 'Unable to connect to backend server');
    } finally {
      setLoadingHealth(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const coreModules = [
    { title: 'Company Explorer', icon: Building2, desc: 'Analyze tech stacks, hiring criteria, and skill benchmarks across top target companies.' },
    { title: 'Skill Gap Analysis', icon: TrendingUp, desc: 'Deterministic gap computation between your current skills and target role requirements.' },
    { title: 'Personalized Roadmaps', icon: BookOpen, desc: 'Dynamic, topic-by-topic learning curves with verified high-yield learning resources.' },
    { title: 'Placement Readiness', icon: Award, desc: 'Transparent, explainable readiness metric based on objective mastery, not black-box guesses.' },
    { title: 'AI Resume Analyzer', icon: FileText, desc: 'In-depth parsing and ATS alignment for target roles, identifying missing skills and impact gaps.' },
    { title: 'AI Career Coach', icon: Bot, desc: 'Context-aware placement mentor giving actionable recommendations for your specific roadmap.' },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-teal-500/10 via-emerald-500/5 to-transparent pointer-events-none blur-3xl -z-10" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 dark:bg-teal-950/40 border border-teal-500/20 text-teal-700 dark:text-teal-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-teal-500" />
          Production-Quality Placement Readiness Platform
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight sm:leading-none">
          Accelerate your placement journey with <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500">AI-driven precision</span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Explore target companies, diagnose skill gaps with mathematical accuracy, execute personalized roadmaps, and track placement readiness in real-time.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/register">
            <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Get Started Free
            </Button>
          </Link>
          <Link to="/companies">
            <Button variant="outline" size="lg">
              Explore Companies
            </Button>
          </Link>
        </div>
      </section>

      {/* Live System Diagnostics (Foundation Verification) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <Card className="bg-slate-900 text-white border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-wide text-white">Foundation Diagnostics</h3>
                <p className="text-xs text-slate-400">Live heartbeat of CareerPilot AI Full-Stack Core</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={fetchHealth}
                isLoading={loadingHealth}
                className="text-slate-300 hover:text-white hover:bg-slate-800"
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Refresh Check
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Backend API Status */}
            <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
              <div className="p-2 rounded-md bg-slate-800 text-teal-400">
                <Server className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">FastAPI Engine</p>
                <div className="flex items-center gap-1.5">
                  {loadingHealth ? (
                    <span className="text-xs text-slate-400">Checking...</span>
                  ) : healthData ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-xs font-semibold text-emerald-400">Online ({pingLatency}ms)</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                      <span className="text-xs font-semibold text-rose-400">Unreachable</span>
                    </>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Port 8000 • /api/v1/health</p>
              </div>
            </div>

            {/* MongoDB Connection Status */}
            <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
              <div className="p-2 rounded-md bg-slate-800 text-teal-400">
                <Database className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">MongoDB Motor</p>
                <div className="flex items-center gap-1.5">
                  {loadingHealth ? (
                    <span className="text-xs text-slate-400">Pinging...</span>
                  ) : healthData?.database?.status === 'connected' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-xs font-semibold text-emerald-400">Connected ({healthData.database.name})</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-xs font-semibold text-amber-400">Standby (Local/Atlas)</span>
                    </>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Async Motor Driver</p>
              </div>
            </div>

            {/* UI Client Shell */}
            <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
              <div className="p-2 rounded-md bg-slate-800 text-teal-400">
                <Compass className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">React Client</p>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs font-semibold text-emerald-400">Vite 5 + React 18</span>
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Tailwind CSS + Dark Mode</p>
              </div>
            </div>
          </div>

          {healthError && (
            <div className="mt-4 p-3 rounded-lg bg-rose-950/40 border border-rose-900/60 text-xs text-rose-300 flex items-center justify-between">
              <span>{healthError} (Make sure the backend is running at http://localhost:8000)</span>
            </div>
          )}
        </Card>
      </section>

      {/* Core Platform Modules Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Architecture Designed for High-Yield Results
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            From deterministic skill diagnostics to explainable readiness scoring, each module powers your preparation loop.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coreModules.map((module, i) => {
            const Icon = module.icon;
            return (
              <Card key={i} hoverEffect className="group">
                <div className="w-10 h-10 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-base text-slate-900 dark:text-white mb-1.5">
                  {module.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {module.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};

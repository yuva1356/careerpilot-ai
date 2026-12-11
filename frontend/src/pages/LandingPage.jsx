import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Building2,
  TrendingUp,
  Award,
  BookOpen,
  FileText,
  Bot,
  Target,
  Rocket,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const workflowSteps = [
    {
      step: '01',
      title: 'Pinpoint Your Gaps',
      icon: Target,
      desc: 'Select your target companies and roles to compute exact skill gaps against real hiring benchmarks.',
    },
    {
      step: '02',
      title: 'Verify & Level Up',
      icon: CheckCircle2,
      desc: 'Follow a structured topic roadmap and pass skill diagnostics to turn self-reported skills into verified proof.',
    },
    {
      step: '03',
      title: 'Apply With Confidence',
      icon: Rocket,
      desc: 'Rewrite resume bullets for ATS impact and rehearse company-specific interviews with your AI Career Coach.',
    },
  ];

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
          AI-Powered Career &amp; Placement Co-Pilot
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight sm:leading-none">
          Accelerate your placement journey with <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500">AI-driven precision</span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Explore target companies, diagnose skill gaps with mathematical accuracy, execute personalized roadmaps, and track placement readiness in real-time.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to={isAuthenticated ? '/dashboard' : '/register'}>
            <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
              {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
            </Button>
          </Link>
          <Link to="/companies">
            <Button variant="outline" size="lg">
              Explore Companies
            </Button>
          </Link>
        </div>
      </section>

      {/* 3-Step Placement Workflow Showcase */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <Card className="bg-slate-900 text-white border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-wide text-white">Your 3-Step Placement Loop</h3>
                <p className="text-xs text-slate-400">Built for students &amp; job seekers targeting top tech roles</p>
              </div>
            </div>
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              <Button variant="ghost" size="sm" className="text-teal-300 hover:text-white hover:bg-slate-800" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                {isAuthenticated ? 'Open Dashboard' : 'Start Free'}
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {workflowSteps.map((item) => {
              const StepIcon = item.icon;
              return (
                <div key={item.step} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
                      <StepIcon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-500">{item.step}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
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

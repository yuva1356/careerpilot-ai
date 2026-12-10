import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  TrendingUp, 
  BookOpen, 
  CheckSquare, 
  FileText, 
  Bot, 
  ArrowUpRight 
} from 'lucide-react';
import { Card } from '../common/Card';

export const QuickActionsGrid = () => {
  const actions = [
    {
      title: 'Company Explorer',
      desc: 'Discover hiring criteria, tech stacks & patterns',
      path: '/companies',
      icon: Building2,
      tag: 'Explore',
      color: 'from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Skill Gap Radar',
      desc: 'Diagnose missing skills against target firms',
      path: '/skill-gap',
      icon: TrendingUp,
      tag: 'Diagnostic',
      color: 'from-teal-500/10 to-emerald-500/10 text-teal-600 dark:text-teal-400',
    },
    {
      title: 'Personalized Roadmap',
      desc: 'Step-by-step milestones with vetted resources',
      path: '/roadmaps',
      icon: BookOpen,
      tag: 'Curriculum',
      color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Assessment Center',
      desc: 'Take topic-based MCQs, technical & aptitude tests',
      path: '/assessments',
      icon: CheckSquare,
      tag: 'Evaluation',
      color: 'from-violet-500/10 to-purple-500/10 text-violet-600 dark:text-violet-400',
    },
    {
      title: 'AI Resume Analyzer',
      desc: 'ATS scan, missing keywords & role alignment',
      path: '/resumes',
      icon: FileText,
      tag: 'AI Powered',
      color: 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      title: 'AI Career Coach',
      desc: 'Context-aware advice for your specific roadmap',
      path: '/coach',
      icon: Bot,
      tag: 'AI Mentor',
      color: 'from-rose-500/10 to-pink-500/10 text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Core Accelerator Modules
        </h3>
        <span className="text-xs text-slate-400">Integrated suite</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {actions.map((act, i) => {
          const Icon = act.icon;
          return (
            <Link key={i} to={act.path} className="group">
              <Card
                hoverEffect
                className="p-4.5 flex items-start justify-between gap-3 h-full border-slate-200/80 dark:border-dark-border group-hover:border-teal-500/60 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${act.color} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                        {act.title}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {act.desc}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

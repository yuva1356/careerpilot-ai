import React from 'react';
import { Compass, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface transition-colors duration-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-slate-900 dark:text-white">CareerPilot AI</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Production-grade, AI-powered Placement Readiness and Career Accelerator platform for ambitious students and engineering talent.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">Core Engine</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>Target Company Explorer</li>
              <li>Skill Gap Matrix</li>
              <li>Personalized Roadmaps</li>
              <li>Placement Readiness Score</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">AI Intelligence</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>AI Resume Analyzer</li>
              <li>Contextual Career Coach</li>
              <li>Assessment Engine</li>
              <li>Progress & Analytics</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">Architecture</h4>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-dark-card border border-slate-200/60 dark:border-dark-border text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center justify-between font-mono text-[11px] mb-1">
                <span>FastAPI + React</span>
                <span className="text-emerald-600 dark:text-emerald-400">v1.0.0</span>
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Built with deterministic precision & explainable AI.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CareerPilot AI. All rights reserved.</p>
          <div className="flex items-center gap-1 mt-2 sm:mt-0">
            <span>Built for high-impact campus placements</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

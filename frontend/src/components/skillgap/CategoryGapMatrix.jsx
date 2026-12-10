import React from 'react';
import { Layers, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card } from '../common/Card';

export const CategoryGapMatrix = ({ categories = [] }) => {
  const getCategoryTitle = (k) => {
    switch (k) {
      case 'core_cs': return 'Core Computer Science';
      case 'languages': return 'Programming Languages';
      case 'frameworks': return 'Frameworks & Libraries';
      case 'databases': return 'Databases & Storage';
      case 'tools': return 'Developer Tools & Cloud';
      case 'soft_skills': return 'Soft & Placement Skills';
      default: return k.replace('_', ' ');
    }
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Category Preparedness Matrix
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Coverage across essential engineering domains
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.category}
            className="p-4 rounded-xl border border-slate-200/80 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surface space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                {getCategoryTitle(cat.category)}
              </h4>
              <span className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">
                {cat.coverage_percentage}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-teal-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${cat.coverage_percentage}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3 h-3" /> {cat.matched_count} Matched
              </span>
              <span className="flex items-center gap-1 text-rose-500 font-semibold">
                <AlertCircle className="w-3 h-3" /> {cat.gap_count} Gaps
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

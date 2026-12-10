import React from 'react';
import { CheckCircle2, CircleDashed, Sparkles, TrendingUp } from 'lucide-react';

export const ProfileCompletionBar = ({ completion }) => {
  if (!completion) return null;

  const { total_percentage = 0, sections = {}, next_action_tip = '' } = completion;

  const getStatusColor = (pct) => {
    if (pct >= 80) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (pct >= 50) return 'text-teal-500 bg-teal-500/10 border-teal-500/20';
    return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Profile Readiness Index</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Directly powers Placement Readiness in Module 10</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusColor(total_percentage)}`}>
            {total_percentage >= 80 ? 'Placement Ready' : total_percentage >= 50 ? 'Developing' : 'Getting Started'}
          </span>
          <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
            {total_percentage}%
          </span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="w-full bg-slate-100 dark:bg-dark-surface rounded-full h-2.5 overflow-hidden">
        <div
          className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${total_percentage}%` }}
        />
      </div>

      {/* Section Checklist Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
        {Object.entries(sections).map(([key, sec]) => (
          <div
            key={key}
            className={`p-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
              sec.completed
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300'
                : 'bg-slate-50 dark:bg-dark-surface border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            {sec.completed ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <CircleDashed className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span className="truncate font-medium">{sec.title}</span>
          </div>
        ))}
      </div>

      {/* Next Action Tip */}
      {next_action_tip && (
        <div className="p-3 rounded-lg bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/60 dark:border-teal-900/40 text-xs text-teal-800 dark:text-teal-300 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
          <span>
            <strong className="font-semibold">Next recommendation:</strong> {next_action_tip}
          </span>
        </div>
      )}
    </div>
  );
};

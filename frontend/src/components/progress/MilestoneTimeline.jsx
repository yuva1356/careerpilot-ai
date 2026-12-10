import React from 'react';
import { Award, Sparkles, User, TrendingUp, CheckCircle2 } from 'lucide-react';
import { Card } from '../common/Card';

export const MilestoneTimeline = ({ milestones = [] }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'sparkles': return <Sparkles className="w-4 h-4 text-teal-500" />;
      case 'award': return <Award className="w-4 h-4 text-amber-500" />;
      case 'trending': return <TrendingUp className="w-4 h-4 text-emerald-500" />;
      default: return <User className="w-4 h-4 text-blue-500" />;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recently';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Milestone History</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Achievements unlocked on your roadmap</p>
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        {milestones.map((m, idx) => (
          <div key={idx} className="flex items-start gap-3 text-left">
            <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
              {getIcon(m.icon_type)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                  {m.title}
                </h4>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {formatDate(m.achieved_at)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {m.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

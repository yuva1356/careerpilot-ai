import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, AlertCircle, CheckCircle2, ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export const GapPriorityCard = ({ item }) => {
  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'critical':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-900';
      case 'moderate':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    }
  };

  return (
    <Card hoverEffect className="p-5 flex flex-col justify-between space-y-4 text-left group">
      <div className="space-y-3">
        {/* Top bar: Rank, Category, Severity */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-teal-600 text-white font-mono font-bold text-xs flex items-center justify-center">
              #{item.priority_rank}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {item.category.replace('_', ' ')}
            </span>
          </div>

          <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full border ${getSeverityBadge(item.severity)}`}>
            {item.severity === 'critical' ? 'High Impact Gap' : item.severity === 'moderate' ? 'Skill Upgrade' : 'Interview Ready'}
          </span>
        </div>

        {/* Skill Name & Proficiency Gap */}
        <div>
          <h4 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
            {item.skill_name}
          </h4>

          <div className="mt-2 flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1">
              <span className="text-slate-400">Your level:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                {item.student_proficiency || 'Missing'}
              </span>
            </div>
            <span className="text-slate-300">&rarr;</span>
            <div className="flex items-center gap-1">
              <span className="text-slate-400">Target level:</span>
              <span className="font-bold text-teal-600 dark:text-teal-400 capitalize">
                {item.target_proficiency}
              </span>
            </div>
          </div>
        </div>

        {/* Demanded By Target Companies */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Required by ({item.frequency_count} target firms):
          </span>
          <div className="flex flex-wrap gap-1">
            {item.demanded_by.map((c) => (
              <span
                key={c}
                className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <Building2 className="w-2.5 h-2.5 text-teal-500" />
                {c}
              </span>
            ))}
          </div>
        </div>

        {/* Recommendation text */}
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-2.5">
          {item.recommendation}
        </p>
      </div>

      {/* Action to Bridge Gap */}
      <Link to={`/roadmaps?skill=${encodeURIComponent(item.skill_name)}`}>
        <Button variant="outline" size="sm" className="w-full justify-between group-hover:border-teal-500">
          <span>Bridge in Roadmap</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </Link>
    </Card>
  );
};

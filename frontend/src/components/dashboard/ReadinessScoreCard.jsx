import React from 'react';
import { Award, Info, Sparkles, TrendingUp, CheckCircle2 } from 'lucide-react';
import { Card } from '../common/Card';
import { Link } from 'react-router-dom';

export const ReadinessScoreCard = ({ readiness }) => {
  const score = readiness?.score || 0;
  const status = readiness?.status || 'Initial Assessment';
  const factors = readiness?.factors || {};
  const explanation = readiness?.explanation || '';

  const getBadgeColor = (s) => {
    if (s >= 75) return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    if (s >= 50) return 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20';
    return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
  };

  const getRingColor = (s) => {
    if (s >= 75) return 'text-emerald-500';
    if (s >= 50) return 'text-teal-500';
    return 'text-amber-500';
  };

  return (
    <Card className="p-6 relative overflow-hidden flex flex-col justify-between space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Placement Readiness Index</h3>
        </div>
        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getBadgeColor(score)}`}>
          {status}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Radial Meter Display */}
        <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-slate-100 dark:text-slate-800"
              strokeWidth="3.5"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={`${getRingColor(score)} transition-all duration-700 ease-out`}
              strokeDasharray={`${score}, 100`}
              strokeWidth="3.5"
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">{score}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">/ 100</span>
          </div>
        </div>

        {/* 4 Objective Pillars Breakdown */}
        <div className="flex-1 w-full space-y-2.5">
          {Object.entries(factors).map(([name, val]) => (
            <div key={name} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="truncate">{name}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{val} / 25</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-dark-surface rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-teal-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(val / 25) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Explanatory Transparency Box */}
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          {explanation}
        </p>
      </div>
    </Card>
  );
};

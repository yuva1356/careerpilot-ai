import React from 'react';
import { Flame, Calendar, Check, Zap } from 'lucide-react';
import { Card } from '../common/Card';

export const StreakWidget = ({ streak }) => {
  const currentStreak = streak?.current_streak || 1;
  const consistencyScore = streak?.consistency_score || 50;
  const weeklyActivity = streak?.weekly_activity || [true, false, false, false, false, false, false];

  const daysLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <Card className="p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center animate-pulse-subtle">
            <Flame className="w-5 h-5 fill-amber-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Daily Learning Streak</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Consistency in placement prep</p>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-baseline gap-1 justify-end">
            <span className="text-2xl font-black text-amber-500 font-mono">{currentStreak}</span>
            <span className="text-xs font-semibold text-slate-500">Days</span>
          </div>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Active Today
          </span>
        </div>
      </div>

      {/* 7-Day Consistency Track */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span>Weekly Target</span>
          <span>{consistencyScore}% Consistency</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {daysLabels.map((day, idx) => {
            const isActive = weeklyActivity[idx] || (idx === 6); // Today active
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div
                  className={`w-full h-8 rounded-lg flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-amber-500 text-white shadow-xs font-bold'
                      : 'bg-slate-100 dark:bg-dark-surface text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {isActive ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <span className="text-[10px]">&bull;</span>}
                </div>
                <span className="text-[10px] font-semibold text-slate-400">{day}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
        <span className="flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-500" /> Keep learning daily to build momentum
        </span>
      </div>
    </Card>
  );
};

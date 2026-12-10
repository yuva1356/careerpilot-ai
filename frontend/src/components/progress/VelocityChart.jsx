import React from 'react';
import { BarChart3, Clock, CheckCircle2 } from 'lucide-react';
import { Card } from '../common/Card';

export const VelocityChart = ({ velocity = [] }) => {
  const maxHours = Math.max(...velocity.map((v) => v.hours_spent), 4.0);

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Daily Learning Velocity</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Hours invested across the past 7 days</p>
          </div>
        </div>
      </div>

      {/* 7-Day Bar Chart */}
      <div className="grid grid-cols-7 gap-3 h-36 items-end pt-4 pb-2 border-b border-slate-100 dark:border-slate-800">
        {velocity.map((day, idx) => {
          const heightPct = Math.max((day.hours_spent / maxHours) * 100, 8);
          const isToday = idx === velocity.length - 1;

          return (
            <div key={day.date_str || idx} className="flex flex-col items-center gap-2 h-full justify-end group">
              {/* Tooltip / Hours display on hover or if > 0 */}
              <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-teal-600 transition-colors">
                {day.hours_spent > 0 ? `${day.hours_spent}h` : '0h'}
              </span>

              {/* Bar */}
              <div className="w-full max-w-[28px] bg-slate-100 dark:bg-dark-surface rounded-t-lg overflow-hidden h-full flex items-end">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-lg transition-all duration-500 ${
                    isToday
                      ? 'bg-teal-500 shadow-sm'
                      : day.hours_spent > 0
                      ? 'bg-teal-600/80 dark:bg-teal-500/70'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              </div>

              {/* Day label */}
              <span
                className={`text-[11px] font-bold ${
                  isToday ? 'text-teal-600 dark:text-teal-400 font-extrabold' : 'text-slate-400'
                }`}
              >
                {day.day_name}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> Active study day
        </span>
        <span className="font-mono text-[11px]">
          Total: {velocity.reduce((acc, v) => acc + v.hours_spent, 0).toFixed(1)}h logged
        </span>
      </div>
    </Card>
  );
};

import React, { useState } from 'react';
import { Target, Clock, Edit2, Check, X, Sparkles, TrendingUp } from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export const WeeklyGoalCard = ({ data, onUpdateGoal }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newTarget, setNewTarget] = useState(data?.weekly_hours_target || 12);
  const [isSaving, setIsSaving] = useState(false);

  const logged = data?.weekly_hours_logged || 0;
  const target = data?.weekly_hours_target || 12;
  const goalPct = data?.weekly_goal_percentage || 0;
  const paceStatus = data?.pace_status || 'On Track';
  const velocityTip = data?.velocity_tip || '';

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateGoal({
        weekly_hours_target: parseFloat(newTarget),
        daily_minimum_minutes: 45,
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update goal:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const getPaceBadgeColor = (status) => {
    switch (status) {
      case 'Ahead of Schedule':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'On Track':
        return 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border-teal-200 dark:border-teal-800';
      default:
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    }
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Weekly Learning Target</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Target hours vs actual velocity</p>
          </div>
        </div>

        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getPaceBadgeColor(paceStatus)}`}>
          {paceStatus}
        </span>
      </div>

      {/* Progress & Target numbers */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
              {logged}h
            </span>
            <span className="text-sm font-semibold text-slate-400 font-mono">
              / {target}h target
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  setNewTarget(target);
                  setIsEditing(true);
                }}
                className="text-xs text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Edit2 className="w-3 h-3" /> Adjust Target
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="2"
                  max="50"
                  step="1"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="w-16 text-xs p-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-dark-surface text-center font-mono font-bold"
                />
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="p-1 rounded bg-teal-600 text-white hover:bg-teal-500"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="p-1 rounded text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-100 dark:bg-dark-surface rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(goalPct, 100)}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-slate-400 font-mono">
          <span>0%</span>
          <span>{goalPct}% of weekly quota</span>
          <span>100%</span>
        </div>
      </div>

      {/* Actionable tip */}
      {velocityTip && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{velocityTip}</p>
        </div>
      )}
    </Card>
  );
};

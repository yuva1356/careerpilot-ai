import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, BookOpen } from 'lucide-react';
import { Card } from '../common/Card';
import { RoadmapItemCard } from './RoadmapItemCard';

export const MilestonePhaseCard = ({ phase, onToggleStatus, updatingItemId }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const isFullyCompleted = phase.completed_items_count === phase.total_items_count && phase.total_items_count > 0;

  return (
    <Card className="p-6 space-y-5">
      {/* Header */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-9 h-9 rounded-xl font-bold font-mono text-sm flex items-center justify-center shrink-0 shadow-xs ${
              isFullyCompleted
                ? 'bg-emerald-500 text-white'
                : 'bg-teal-600 text-white'
            }`}
          >
            {isFullyCompleted ? <CheckCircle2 className="w-5 h-5" /> : `P${phase.phase_number}`}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                Phase {phase.phase_number}
              </span>
              <span className="text-xs text-slate-400">&bull;</span>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {phase.title}
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              {phase.goal}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
              {phase.completed_items_count} / {phase.total_items_count}
            </span>
            <span className="text-[10px] text-slate-400 block">Topics Done</span>
          </div>

          <button
            type="button"
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Progress Track for Phase */}
      <div className="w-full bg-slate-100 dark:bg-dark-surface rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isFullyCompleted ? 'bg-emerald-500' : 'bg-teal-500'
          }`}
          style={{ width: `${phase.progress_percentage}%` }}
        />
      </div>

      {/* Topics List */}
      {isExpanded && (
        <div className="space-y-3 pt-1">
          {phase.items.map((item) => (
            <RoadmapItemCard
              key={item.id}
              item={item}
              onToggleStatus={onToggleStatus}
              isUpdating={updatingItemId === item.id}
            />
          ))}
        </div>
      )}
    </Card>
  );
};

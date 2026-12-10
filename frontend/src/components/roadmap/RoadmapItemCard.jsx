import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  ExternalLink, 
  PlayCircle, 
  FileText, 
  Code2, 
  BookOpen,
  Loader2
} from 'lucide-react';
import { Card } from '../common/Card';

export const RoadmapItemCard = ({ item, onToggleStatus, isUpdating = false }) => {
  const isCompleted = item.status === 'completed';
  const isInProgress = item.status === 'in_progress';

  const getResourceIcon = (type) => {
    switch (type) {
      case 'video': return <PlayCircle className="w-3.5 h-3.5 text-rose-500" />;
      case 'practice': return <Code2 className="w-3.5 h-3.5 text-amber-500" />;
      case 'documentation': return <BookOpen className="w-3.5 h-3.5 text-teal-500" />;
      default: return <FileText className="w-3.5 h-3.5 text-blue-500" />;
    }
  };

  const handleNextStatus = () => {
    if (isCompleted) {
      onToggleStatus(item.id, 'not_started');
    } else if (isInProgress) {
      onToggleStatus(item.id, 'completed');
    } else {
      onToggleStatus(item.id, 'completed');
    }
  };

  return (
    <div
      className={`p-4.5 rounded-2xl border transition-all text-left space-y-3 ${
        isCompleted
          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40'
          : isInProgress
          ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-300 dark:border-teal-800'
          : 'bg-white dark:bg-dark-card border-slate-200/80 dark:border-dark-border hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {/* Status Checkbox / Action */}
          <button
            type="button"
            disabled={isUpdating}
            onClick={handleNextStatus}
            className="mt-0.5 text-slate-400 hover:text-teal-600 transition-colors shrink-0"
            title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
          >
            {isUpdating ? (
              <Loader2 className="w-5 h-5 text-teal-600 animate-spin" />
            ) : isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
            ) : isInProgress ? (
              <div className="w-5 h-5 rounded-full border-2 border-teal-500 flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
              </div>
            ) : (
              <Circle className="w-5 h-5 text-slate-300 hover:text-slate-400" />
            )}
          </button>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4
                className={`font-bold text-sm tracking-tight ${
                  isCompleted
                    ? 'text-emerald-900 dark:text-emerald-200 line-through opacity-80'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {item.title}
              </h4>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                {item.skill_name}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {item.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-slate-400 text-xs shrink-0 font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>{item.estimated_hours}h</span>
        </div>
      </div>

      {/* Verified Trusted Learning Resources */}
      {item.resources?.length > 0 && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-slate-400">Vetted Resources:</span>
          {item.resources.map((res, i) => (
            <a
              key={i}
              href={res.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-surface text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 transition-colors shadow-2xs"
            >
              {getResourceIcon(res.resource_type)}
              <span>{res.title}</span>
              <span className="text-[9px] font-mono text-slate-400">({res.platform})</span>
              <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

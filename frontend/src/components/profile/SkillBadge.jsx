import React from 'react';
import { X, CheckCircle2, Award } from 'lucide-react';

export const SkillBadge = ({ skill, onUpdateProficiency, onDelete, disabled = false }) => {
  const getProficiencyColor = (level) => {
    switch (level) {
      case 'advanced':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'intermediate':
        return 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border-teal-200 dark:border-teal-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="inline-flex items-center gap-2 p-2 rounded-xl border border-slate-200/90 dark:border-dark-border bg-white dark:bg-dark-surface shadow-xs hover:shadow-sm transition-all group">
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
            {skill.name}
          </span>
          {skill.is_verified ? (
            <span title="Verified via Assessment" className="text-emerald-500">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          ) : (
            <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1 py-0.2 rounded text-[9px]">
              Self
            </span>
          )}
        </div>

        {/* Inline proficiency selector */}
        <select
          value={skill.proficiency}
          disabled={disabled}
          onChange={(e) => onUpdateProficiency(skill.name, e.target.value)}
          className={`mt-1 text-[11px] font-semibold rounded-md px-1.5 py-0.5 border cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-500 ${getProficiencyColor(
            skill.proficiency
          )}`}
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      {/* Delete button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onDelete(skill.name)}
        className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors ml-1"
        title={`Remove ${skill.name}`}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

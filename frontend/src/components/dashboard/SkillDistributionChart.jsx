import React from 'react';
import { Award, Layers, TrendingUp } from 'lucide-react';
import { Card } from '../common/Card';
import { Link } from 'react-router-dom';

export const SkillDistributionChart = ({ skills }) => {
  const total = skills?.total_skills || 0;
  const adv = skills?.advanced_count || 0;
  const inter = skills?.intermediate_count || 0;
  const beg = skills?.beginner_count || 0;
  const categories = skills?.categories || {};

  const getCategoryTitle = (k) => {
    switch (k) {
      case 'languages': return 'Languages';
      case 'frameworks': return 'Frameworks';
      case 'databases': return 'Databases';
      case 'tools': return 'Tools & Cloud';
      case 'core_cs': return 'Core CS';
      case 'soft_skills': return 'Soft Skills';
      default: return k;
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Skill Matrix Breakdown</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{total} skills in inventory</p>
          </div>
        </div>
        <Link to="/profile" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
          Manage &rarr;
        </Link>
      </div>

      {total === 0 ? (
        <div className="text-center py-6 text-xs text-slate-400">
          No skills added yet.{' '}
          <Link to="/profile" className="text-teal-600 font-semibold underline">
            Add skills
          </Link>{' '}
          to view distribution.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Stacked Proficiency Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Proficiency Ratio</span>
              <span className="font-mono text-[11px] text-slate-400">
                Adv: {adv} | Int: {inter} | Beg: {beg}
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-dark-surface h-3 rounded-full overflow-hidden flex">
              {adv > 0 && (
                <div
                  style={{ width: `${(adv / total) * 100}%` }}
                  className="bg-emerald-500 h-full"
                  title={`Advanced: ${adv}`}
                />
              )}
              {inter > 0 && (
                <div
                  style={{ width: `${(inter / total) * 100}%` }}
                  className="bg-teal-500 h-full"
                  title={`Intermediate: ${inter}`}
                />
              )}
              {beg > 0 && (
                <div
                  style={{ width: `${(beg / total) * 100}%` }}
                  className="bg-slate-400 h-full"
                  title={`Beginner: ${beg}`}
                />
              )}
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-0.5">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Advanced ({adv})</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-500" /> Intermediate ({inter})</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400" /> Beginner ({beg})</span>
            </div>
          </div>

          {/* Categorized Pills */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block mb-2">
              Categories
            </span>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(categories).map(([cat, count]) => (
                <span
                  key={cat}
                  className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-medium"
                >
                  {getCategoryTitle(cat)}: <strong>{count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

import React from 'react';
import { Layers } from 'lucide-react';
import { Card } from '../common/Card';

export const CategoryDomainProgress = ({ categories = [] }) => {
  const getCategoryTitle = (k) => {
    switch (k) {
      case 'core_cs': return 'Core Computer Science';
      case 'languages': return 'Programming Languages';
      case 'frameworks': return 'Frameworks & Libraries';
      case 'databases': return 'Databases & Storage';
      case 'tools': return 'Developer Tools & Cloud';
      case 'soft_skills': return 'Behavioral & Leadership';
      default: return k.replace('_', ' ');
    }
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Domain Mastery Progress</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Curriculum completion across engineering fields</p>
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        {categories.map((cat) => (
          <div key={cat.category} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {getCategoryTitle(cat.category)}
              </span>
              <span className="font-mono text-slate-500">
                {cat.completed_topics} / {cat.total_topics} topics ({cat.percentage}%)
              </span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-dark-surface rounded-full h-2 overflow-hidden">
              <div
                className="bg-teal-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${cat.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

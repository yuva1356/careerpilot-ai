import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, IndianRupee, Bookmark, BookmarkCheck, ArrowRight } from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export const CompanyCard = ({ company, onToggleTarget, isTargeting = false }) => {
  const getMatchBadge = (match) => {
    if (match === null || match === undefined) return null;
    let color = 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    if (match >= 75) color = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    else if (match >= 50) color = 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border-teal-200 dark:border-teal-800';

    return (
      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${color} font-mono`}>
        {match}% Match
      </span>
    );
  };

  const getTierBadge = (tier) => {
    switch (tier) {
      case 'Tier 1':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'Startup':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <Card hoverEffect className="p-5 flex flex-col justify-between space-y-4 group">
      <div className="space-y-3">
        {/* Top bar: Tier, Match, and Target Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getTierBadge(company.tier)}`}>
              {company.tier}
            </span>
            <span className="text-[10px] text-slate-500 font-medium truncate max-w-[120px]">
              {company.industry}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {getMatchBadge(company.match_percentage)}
            <button
              type="button"
              disabled={isTargeting}
              onClick={(e) => {
                e.preventDefault();
                onToggleTarget(company.name);
              }}
              title={company.is_targeted ? 'Remove from Target List' : 'Target this company'}
              className={`p-1.5 rounded-lg border transition-colors ${
                company.is_targeted
                  ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-600 dark:text-teal-400'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {company.is_targeted ? (
                <BookmarkCheck className="w-4 h-4 fill-teal-600 dark:fill-teal-400" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Company Title and Avatar */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-slate-800 flex items-center justify-center font-bold text-lg text-teal-600 dark:text-teal-400 shrink-0 group-hover:scale-105 transition-transform">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              {company.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 shrink-0" />
              {company.location}
            </p>
          </div>
        </div>

        {/* Package & Skill Info */}
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">CTC Range</span>
            <span className="font-bold text-slate-900 dark:text-white font-mono">{company.ctc_range}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Required Skills</span>
            <span className="font-bold text-teal-600 dark:text-teal-400">{company.skill_count} Skills</span>
          </div>
        </div>

        {/* Roles preview chips */}
        <div className="flex flex-wrap gap-1">
          {(company.roles_offered || []).slice(0, 2).map((r) => (
            <span
              key={r}
              className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-400 font-medium truncate max-w-[150px]"
            >
              {r}
            </span>
          ))}
          {(company.roles_offered || []).length > 2 && (
            <span className="text-[10px] text-slate-400 self-center">
              +{company.roles_offered.length - 2} more
            </span>
          )}
        </div>
      </div>

      {/* Action CTA */}
      <Link to={`/companies/${company.slug}`} className="block pt-1">
        <Button variant="outline" size="sm" className="w-full justify-between group-hover:border-teal-500">
          <span>View Criteria & Skills</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </Link>
    </Card>
  );
};

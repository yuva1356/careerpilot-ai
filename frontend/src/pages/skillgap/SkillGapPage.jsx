import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Building2, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  BookOpen, 
  Award, 
  Layers, 
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { GapPriorityCard } from '../../components/skillgap/GapPriorityCard';
import { CategoryGapMatrix } from '../../components/skillgap/CategoryGapMatrix';
import { skillGapService } from '../../services/skillGapService';
import { useAuth } from '../../context/AuthContext';

export const SkillGapPage = () => {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [activeFilter, setActiveFilter] = useState('critical'); // 'critical', 'moderate', 'proficient', 'all'
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchAnalysis = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const res = await skillGapService.getSkillGapAnalysis();
      setData(res);
    } catch (err) {
      console.error('Failed to load skill gap analysis:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500">
          Diagnosing skill requirements across target companies...
        </p>
      </div>
    );
  }

  const criticalGaps = data?.critical_gaps || [];
  const moderateGaps = data?.moderate_gaps || [];
  const proficientSkills = data?.proficient_skills || [];
  const topActions = data?.top_priority_actions || [];
  const targetCompanies = data?.target_companies || [];
  const targetRoles = data?.target_roles || [];

  const getFilteredItems = () => {
    switch (activeFilter) {
      case 'critical': return criticalGaps;
      case 'moderate': return moderateGaps;
      case 'proficient': return proficientSkills;
      default: return [...criticalGaps, ...moderateGaps, ...proficientSkills];
    }
  };

  const displayedItems = getFilteredItems();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Hero Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 text-white shadow-xl border border-teal-900/40 relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider border border-teal-500/30">
            <TrendingUp className="w-3.5 h-3.5" />
            Deterministic Gap Engine
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            Target Skill Gap Diagnostics
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Mathematical comparison of your verified profile skills against hiring benchmarks across{' '}
            <strong className="text-white">{targetCompanies.join(', ')}</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs text-slate-400">Targeting:</span>
            {targetCompanies.map((c) => (
              <span
                key={c}
                className="px-2.5 py-0.5 rounded-md bg-teal-500/20 text-teal-200 border border-teal-500/30 text-xs font-semibold flex items-center gap-1"
              >
                <Building2 className="w-3 h-3 text-teal-400" />
                {c}
              </span>
            ))}
            <Link to="/profile" className="text-xs text-teal-400 hover:underline ml-1">
              Change targets &rarr;
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchAnalysis(false)}
            isLoading={isRefreshing}
            className="text-slate-300 hover:text-white hover:bg-slate-800"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Re-calculate
          </Button>

          <Link to="/roadmaps">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Open Roadmap
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Metrics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Readiness Coverage
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-teal-600 dark:text-teal-400 font-mono">
                {data?.readiness_coverage_percentage}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Met required benchmarks</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Overall Prep Gap
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-rose-500 font-mono">
                {data?.overall_gap_percentage}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Gaps remaining to bridge</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Critical Skill Gaps
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-rose-600 font-mono">
                {criticalGaps.length}
              </span>
              <span className="text-xs text-slate-400 font-bold">Skills</span>
            </div>
            <p className="text-xs text-rose-500 font-semibold mt-1">Highest priority to learn</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Interview Ready
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-emerald-600 font-mono">
                {proficientSkills.length}
              </span>
              <span className="text-xs text-slate-400 font-bold">Skills</span>
            </div>
            <p className="text-xs text-emerald-600 font-semibold mt-1">Satisfies all target firms</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Top Priority Action Recommendations */}
      <Card className="p-6 border-teal-500/40 bg-teal-50/40 dark:bg-teal-950/20 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Priority Action Checklist (Highest Yield)
          </h3>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Focusing on these specific gaps immediately elevates your match across the largest number of target firms:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
          {topActions.map((act, i) => (
            <div
              key={i}
              className="p-3 rounded-xl bg-white dark:bg-dark-card border border-teal-200/60 dark:border-teal-900/60 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2.5"
            >
              <span className="w-5 h-5 rounded-full bg-teal-600 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span className="truncate">{act}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Category Preparedness Breakdown */}
      <CategoryGapMatrix categories={data?.category_breakdown || []} />

      {/* Tab Filter for Detailed Skill Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-dark-border pb-2">
          <div className="flex items-center gap-2">
            {[
              { id: 'critical', label: 'Critical Gaps', count: criticalGaps.length, color: 'text-rose-600' },
              { id: 'moderate', label: 'Needs Upgrade', count: moderateGaps.length, color: 'text-amber-600' },
              { id: 'proficient', label: 'Interview Ready', count: proficientSkills.length, color: 'text-emerald-600' },
              { id: 'all', label: 'All Evaluated', count: data?.total_skills_evaluated || 0 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeFilter === tab.id
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/10 font-mono">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Grid of Priority Skill Gap Cards */}
        {displayedItems.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-400 bg-white dark:bg-dark-card rounded-2xl border border-slate-200/80 dark:border-dark-border">
            No skill items in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedItems.map((item) => (
              <GapPriorityCard key={item.skill_name} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

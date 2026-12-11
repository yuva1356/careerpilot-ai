import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { StreakWidget } from '../../components/dashboard/StreakWidget';
import { ReadinessScoreCard } from '../../components/dashboard/ReadinessScoreCard';
import { QuickActionsGrid } from '../../components/dashboard/QuickActionsGrid';
import { SkillDistributionChart } from '../../components/dashboard/SkillDistributionChart';
import { RecentActivityFeed } from '../../components/dashboard/RecentActivityFeed';
import { OnboardingBanner } from '../../components/dashboard/OnboardingBanner';
import { dashboardService } from '../../services/dashboardService';
import { 
  UserCheck, 
  Sparkles, 
  Building2, 
  TrendingUp, 
  BookOpen, 
  Award, 
  User, 
  LogOut, 
  ArrowRight,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = useState(
    () => localStorage.getItem('cp_onboarding_done') === 'true'
  );

  const fetchDashboardData = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const overview = await dashboardService.getOverview();
      setData(overview);
    } catch (err) {
      console.error('Failed to load dashboard overview:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium tracking-wide">
          Assembling placement readiness dashboard...
        </p>
      </div>
    );
  }

  const u = data?.user || {};
  const completionPct = data?.profile_completeness || 0;
  const companies = data?.target_companies || [];
  const skills = data?.skills || {};
  const readiness = data?.readiness || {};
  const streak = data?.streak || {};
  const activities = data?.recent_activities || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* SaaS Welcome Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 text-white shadow-xl border border-teal-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-2 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
              {u.role === 'admin' ? 'Placement Head' : 'Candidate Pilot'}
            </span>
            <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <UserCheck className="w-3.5 h-3.5" /> Verified Account
            </span>
            <span className="text-xs text-slate-400">&bull;</span>
            <span className="text-xs text-teal-200">
              Profile: <strong>{completionPct}% Complete</strong>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            Welcome, {u.full_name || 'Candidate'}!
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            {u.college_name} {u.degree ? `&bull; ${u.degree}` : ''} {u.branch ? `(${u.branch})` : ''}{' '}
            {u.graduation_year ? `&bull; Batch of ${u.graduation_year}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchDashboardData(false)}
            isLoading={isRefreshing}
            className="text-slate-300 hover:text-white hover:bg-slate-800/80"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>

          <Link to="/profile">
            <Button variant="primary" size="sm" leftIcon={<User className="w-3.5 h-3.5" />}>
              Edit Profile
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={logout}
            className="text-slate-300 border-slate-700 hover:bg-slate-800"
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Sign Out
          </Button>
        </div>
      </div>

      {!onboardingDismissed && completionPct < 75 && (
        <OnboardingBanner
          initialCompanies={companies}
          onComplete={() => {
            setOnboardingDismissed(true);
            fetchDashboardData(false);
          }}
          onDismiss={() => {
            localStorage.setItem('cp_onboarding_done', 'true');
            setOnboardingDismissed(true);
          }}
        />
      )}

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Placement Readiness
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {readiness.score}
              </span>
              <span className="text-xs text-slate-400 font-bold">/100</span>
            </div>
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-1">
              {readiness.status}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Learning Streak
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-amber-500 font-mono">
                {streak.current_streak}
              </span>
              <span className="text-xs text-slate-400 font-bold">Days</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{streak.consistency_score}% Consistency score</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Skills Inventory
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {skills.total_skills}
              </span>
              <span className="text-xs text-slate-400 font-bold">Skills</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {skills.advanced_count} Adv &bull; {skills.intermediate_count} Int &bull; {skills.beginner_count} Beg
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Target Companies
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {companies.length}
              </span>
              <span className="text-xs text-slate-400 font-bold">Targeted</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 truncate max-w-[140px]">
              {companies.join(', ') || 'None selected'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols wide on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <ReadinessScoreCard readiness={readiness} />
          <QuickActionsGrid />
        </div>

        {/* Right Column (1 Col wide on desktop) */}
        <div className="space-y-6">
          <StreakWidget streak={streak} />
          <SkillDistributionChart skills={skills} />
          <RecentActivityFeed activities={activities} />
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Target, 
  Clock, 
  CheckCircle2, 
  Award, 
  BookOpen, 
  ArrowRight, 
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { WeeklyGoalCard } from '../../components/progress/WeeklyGoalCard';
import { VelocityChart } from '../../components/progress/VelocityChart';
import { CategoryDomainProgress } from '../../components/progress/CategoryDomainProgress';
import { MilestoneTimeline } from '../../components/progress/MilestoneTimeline';
import { progressService } from '../../services/progressService';
import { Link } from 'react-router-dom';

export const ProgressTrackerPage = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchProgress = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const summary = await progressService.getSummary();
      setData(summary);
    } catch (err) {
      console.error('Failed to load progress summary:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const handleUpdateGoal = async (goalData) => {
    const updated = await progressService.updateGoal(goalData);
    setData(updated);
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500">Calculating velocity and burn-down analytics...</p>
      </div>
    );
  }

  const weeklyLogged = data?.weekly_hours_logged || 0;
  const weeklyTarget = data?.weekly_hours_target || 12;
  const goalPct = data?.weekly_goal_percentage || 0;
  const overallProg = data?.overall_curriculum_progress || 0;
  const totalTopics = data?.total_topics_count || 0;
  const completedTopics = data?.total_topics_completed || 0;
  const totalHours = data?.total_curriculum_hours || 0;
  const completedHours = data?.total_completed_hours || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 text-white shadow-xl border border-teal-900/40 relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider border border-teal-500/30">
            <TrendingUp className="w-3.5 h-3.5" />
            Consistency & Velocity Tracker
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            Learning Progress & Burn-Down Analytics
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Track weekly study velocity, monitor milestone achievements, and stay on pace for placement offers.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchProgress(false)}
            isLoading={isRefreshing}
            className="text-slate-300 hover:text-white hover:bg-slate-800"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Sync
          </Button>

          <Link to="/roadmaps">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Open Active Roadmap
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Weekly Quota
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-teal-600 dark:text-teal-400 font-mono">
                {goalPct}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{weeklyLogged}h of {weeklyTarget}h logged</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Curriculum Progress
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {overallProg}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{completedTopics} of {totalTopics} topics finished</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Time Invested
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {completedHours}h
              </span>
              <span className="text-xs text-slate-400 font-bold">/ {totalHours}h</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Hands-on preparation time</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Milestones Unlocked
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-purple-600 font-mono">
                {data?.milestones?.length || 0}
              </span>
              <span className="text-xs text-slate-400 font-bold">Badges</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Placement achievements</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Main 2-Column Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Weekly Target & 7-Day Velocity */}
        <div className="space-y-6">
          <WeeklyGoalCard data={data} onUpdateGoal={handleUpdateGoal} />
          <VelocityChart velocity={data?.weekly_velocity || []} />
        </div>

        {/* Right Column: Category Domain Mastery & Milestone History */}
        <div className="space-y-6">
          <CategoryDomainProgress categories={data?.category_progress || []} />
          <MilestoneTimeline milestones={data?.milestones || []} />
        </div>
      </div>
    </div>
  );
};

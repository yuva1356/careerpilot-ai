import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Building2, 
  Clock, 
  CheckCircle2, 
  Award, 
  Sparkles, 
  ArrowRight, 
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { MilestonePhaseCard } from '../../components/roadmap/MilestonePhaseCard';
import { roadmapService } from '../../services/roadmapService';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export const RoadmapPage = () => {
  const { isAuthenticated } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [selectedPhase, setSelectedPhase] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingItemId, setUpdatingItemId] = useState(null);

  useEffect(() => {
    loadRoadmap();
  }, []);

  const loadRoadmap = async () => {
    setIsLoading(true);
    try {
      const data = await roadmapService.getMyRoadmap();
      setRoadmap(data);
    } catch (err) {
      console.error('Failed to load roadmap:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (itemId, newStatus) => {
    setUpdatingItemId(itemId);
    try {
      const updated = await roadmapService.updateItemStatus(itemId, newStatus);
      setRoadmap(updated);
    } catch (err) {
      console.error('Failed to update topic status:', err);
    } finally {
      setUpdatingItemId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500">Assembling personalized placement curriculum...</p>
      </div>
    );
  }

  const phases = roadmap?.phases || [];
  const displayedPhases = selectedPhase === 'all'
    ? phases
    : phases.filter((p) => p.phase_number === parseInt(selectedPhase, 10));

  const progressPct = roadmap?.progress_percentage || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 text-white shadow-xl border border-teal-900/40 relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider border border-teal-500/30">
            <BookOpen className="w-3.5 h-3.5" />
            Curated Placement Curriculum
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            {roadmap?.title || 'Personalized Placement Roadmap'}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Targeting{' '}
            <strong className="text-white">{roadmap?.target_companies?.join(', ') || 'Top Product Firms'}</strong>{' '}
            &bull; Tailored to bridge your diagnosed skill gaps topic by topic.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="text-slate-400">Target Role:</span>
            <span className="font-bold text-teal-300">{roadmap?.target_role}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 relative z-10">
          <Link to="/skill-gap">
            <Button variant="outline" size="sm" className="text-white border-white/20 hover:bg-white/10">
              Review Skill Gaps
            </Button>
          </Link>
          <Link to="/assessments">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Test Readiness
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Roadmap Progress
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-teal-600 dark:text-teal-400 font-mono">
                {progressPct}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Milestones reached</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Completed Topics
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {roadmap?.completed_items}
              </span>
              <span className="text-xs text-slate-400 font-bold">/ {roadmap?.total_items}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Verified modules</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Hours Completed
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {roadmap?.completed_hours}h
              </span>
              <span className="text-xs text-slate-400 font-bold">/ {roadmap?.total_hours}h</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Hands-on prep time</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Milestone Phases
            </p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {phases.length}
              </span>
              <span className="text-xs text-slate-400 font-bold">Phases</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Foundations to Mock</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Phase Jump / Filter Selector */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-dark-border pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setSelectedPhase('all')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors shrink-0 ${
            selectedPhase === 'all'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          All Phases ({phases.length})
        </button>
        {phases.map((ph) => (
          <button
            key={ph.phase_number}
            type="button"
            onClick={() => setSelectedPhase(ph.phase_number.toString())}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors shrink-0 flex items-center gap-1.5 ${
              selectedPhase === ph.phase_number.toString()
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            <span>Phase {ph.phase_number}:</span>
            <span className="truncate max-w-[120px] font-normal">{ph.title}</span>
          </button>
        ))}
      </div>

      {/* Interactive Phase Cards */}
      <div className="space-y-6">
        {displayedPhases.map((phase) => (
          <MilestonePhaseCard
            key={phase.phase_number}
            phase={phase}
            onToggleStatus={handleToggleStatus}
            updatingItemId={updatingItemId}
          />
        ))}
      </div>
    </div>
  );
};

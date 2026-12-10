import React from 'react';
import { 
  Clock, 
  UserCheck, 
  Award, 
  BookOpen, 
  CheckCircle2, 
  FileText, 
  Activity, 
  Compass 
} from 'lucide-react';
import { Card } from '../common/Card';

export const RecentActivityFeed = ({ activities = [] }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'profile_update':
        return <UserCheck className="w-3.5 h-3.5 text-teal-500" />;
      case 'skill_added':
      case 'skill_removed':
        return <Award className="w-3.5 h-3.5 text-emerald-500" />;
      case 'assessment_completed':
        return <CheckCircle2 className="w-3.5 h-3.5 text-violet-500" />;
      case 'roadmap_progress':
        return <BookOpen className="w-3.5 h-3.5 text-blue-500" />;
      case 'resume_analyzed':
        return <FileText className="w-3.5 h-3.5 text-amber-500" />;
      default:
        return <Activity className="w-3.5 h-3.5 text-teal-500" />;
    }
  };

  const formatTimestamp = (dateStr) => {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Recent Activity</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Preparation milestones & audits</p>
          </div>
        </div>
      </div>

      {activities.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-6">No recent activities recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {activities.slice(0, 5).map((act, i) => (
            <div key={act.id || i} className="flex items-start gap-3 text-left">
              <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                {getActivityIcon(act.activity_type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {act.title}
                  </h5>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {formatTimestamp(act.created_at)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {act.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

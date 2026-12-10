import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Trophy, 
  ShieldCheck, 
  Flame, 
  BookOpen, 
  UserCheck, 
  FileCheck, 
  Award, 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  Loader2, 
  ArrowRight
} from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const AchievementsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      setLoading(true);
      const res = await notificationService.getAchievements();
      setData(res);
    } catch (err) {
      console.error('Failed to load achievements:', err);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeIcon = (iconName, unlocked) => {
    const props = { className: `w-7 h-7 ${unlocked ? 'text-primary' : 'text-muted-foreground/60'}` };
    switch (iconName) {
      case 'ShieldCheck': return <ShieldCheck {...props} />;
      case 'Flame': return <Flame {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'UserCheck': return <UserCheck {...props} />;
      case 'FileCheck': return <FileCheck {...props} />;
      case 'Trophy': return <Trophy {...props} />;
      default: return <Award {...props} />;
    }
  };

  const getTierBadge = (tier) => {
    switch (tier) {
      case 'platinum':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      case 'gold':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'silver':
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20';
      default:
        return 'bg-amber-700/10 text-amber-700 dark:text-amber-500 border-amber-700/20';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground font-medium">Loading candidate badges & milestones...</span>
      </div>
    );
  }

  const achievements = data?.achievements || [];
  const totalUnlocked = data?.total_unlocked || 0;
  const totalBadges = data?.total_badges || 0;
  const overallPct = data?.overall_progress_percentage || 0;

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-background to-secondary/10 border border-border p-6 lg:p-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 border border-primary/20">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              Candidate Gamification & Milestones
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Achievements & Badges
            </h1>
            <p className="mt-2 text-base text-muted-foreground leading-relaxed">
              Unlock prestigious badges as you hit key milestones in your placement preparation journey. 
              Each badge elevates your profile visibility and demonstrates engineering discipline to campus recruiters.
            </p>
          </div>

          {/* Progress Pill Box */}
          <div className="p-5 rounded-2xl bg-card border border-border/80 text-center min-w-[220px] shadow-sm">
            <div className="text-3xl font-black text-foreground">
              {totalUnlocked} / {totalBadges}
            </div>
            <span className="text-xs text-muted-foreground block mt-0.5 mb-2">Badges Unlocked</span>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-primary mt-1.5 block">
              {overallPct}% Completed
            </span>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((item) => {
          const isUnlocked = item.is_unlocked;
          return (
            <Card
              key={item.badge_key}
              className={`p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                isUnlocked
                  ? 'border-primary/40 shadow-sm hover:border-primary'
                  : 'opacity-70 border-border/60 hover:opacity-90'
              }`}
            >
              {isUnlocked && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-0.5 rounded-bl-lg flex items-center gap-1 shadow-sm">
                  <CheckCircle2 className="w-3 h-3" />
                  UNLOCKED
                </div>
              )}

              <div>
                {/* Icon & Tier Row */}
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-inner ${
                    isUnlocked
                      ? 'bg-primary/10 border-primary/20 shadow-primary/5'
                      : 'bg-muted/60 border-border/60'
                  }`}>
                    {isUnlocked ? (
                      getBadgeIcon(item.icon, true)
                    ) : (
                      <Lock className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>

                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getTierBadge(item.tier)}`}>
                    {item.tier}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-foreground mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-border/40">
                {isUnlocked ? (
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Unlocked on {new Date(item.unlocked_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground mb-1.5">
                      <span>Requirement Progress</span>
                      <span>{item.progress_percentage}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary/70 rounded-full transition-all"
                        style={{ width: `${item.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

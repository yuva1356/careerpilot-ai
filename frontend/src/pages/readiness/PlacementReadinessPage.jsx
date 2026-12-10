import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Award, 
  TrendingUp, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Target, 
  ArrowRight, 
  Sparkles, 
  Building2, 
  BookOpen, 
  UserCheck, 
  Loader2, 
  AlertCircle,
  HelpCircle,
  Compass,
  Zap
} from 'lucide-react';
import { readinessService } from '../../services/readinessService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const PlacementReadinessPage = () => {
  const navigate = useNavigate();
  const [readinessData, setReadinessData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadReadiness();
  }, []);

  const loadReadiness = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await readinessService.getMyReadiness();
      setReadinessData(data);
    } catch (err) {
      console.error('Failed to load readiness:', err);
      setError('Unable to calculate placement readiness. Please verify your profile setup.');
    } finally {
      setLoading(false);
    }
  };

  const getTierColor = (score) => {
    if (score >= 85) return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 70) return 'text-teal-500 border-teal-500/30 bg-teal-500/10';
    if (score >= 50) return 'text-amber-500 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-500 border-rose-500/30 bg-rose-500/10';
  };

  const getProgressBarColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-teal-500';
    if (score >= 40) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getVerdictBadge = (verdict) => {
    switch (verdict) {
      case 'High Probability':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'Competitive':
        return 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20';
      default:
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground font-medium">
          Evaluating 5 placement pillars, verified skills & company benchmarks...
        </span>
      </div>
    );
  }

  if (error || !readinessData) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-2xl border border-destructive/20 bg-destructive/5 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
        <h3 className="text-lg font-bold text-foreground">Assessment Calculation Error</h3>
        <p className="text-sm text-muted-foreground">{error || 'Could not evaluate readiness index.'}</p>
        <Button onClick={loadReadiness} variant="outline">Retry Calculation</Button>
      </div>
    );
  }

  const {
    overall_score,
    readiness_tier,
    percentile_rank,
    summary,
    pillars,
    company_readiness,
    strengths,
    critical_improvements
  } = readinessData;

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Top Banner & Overall Scorecard */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-background to-secondary/10 border border-border p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {/* Left: Overall Score Circle */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 border border-primary/20">
              <Sparkles className="w-3.5 h-3.5" />
              Multi-Factor Placement Index
            </div>

            <div className="flex items-center gap-6 my-2">
              <div className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center shadow-inner ${getTierColor(overall_score)}`}>
                <span className="text-4xl font-black">{overall_score}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Out of 100</span>
              </div>

              <div>
                <div className="inline-block">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getTierColor(overall_score)}`}>
                    {readiness_tier}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Estimated standing: <strong className="text-foreground">Top {100 - percentile_rank}%</strong> of campus peers
                </p>
              </div>
            </div>
          </div>

          {/* Right: Narrative Summary & Quick Actions */}
          <div className="lg:col-span-2 space-y-4">
            <p className="text-sm text-foreground leading-relaxed">
              {summary}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => navigate('/assessments')}
                className="gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                Verify Skills via Assessments
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate('/roadmaps')}
                className="gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                Advance Roadmap
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate('/profile')}
                className="gap-1.5"
              >
                <UserCheck className="w-4 h-4" />
                Update Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Pillar Score Breakdown */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">The 5 Placement Pillars</h2>
            <p className="text-xs text-muted-foreground">
              Mathematical decomposition of your candidate readiness score
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pillars.map((pillar) => (
            <Card key={pillar.pillar_key} className="p-5 flex flex-col justify-between hover:border-primary/40 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Weight: {Math.round(pillar.weight * 100)}%
                  </span>
                  <span className="text-sm font-black text-foreground">
                    {pillar.score} / 100
                  </span>
                </div>

                <h3 className="text-base font-bold text-foreground mb-1">
                  {pillar.name}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  {pillar.description}
                </p>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-muted/60 overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(pillar.score)}`}
                    style={{ width: `${pillar.score}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-border/40 text-[11px] text-muted-foreground flex items-start gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                <span>{pillar.action_tip}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Target Company Readiness Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">Target Company Benchmarks</h2>
            <p className="text-xs text-muted-foreground">
              Skill compatibility, verified requirements, and offer probabilities
            </p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate('/companies')}
            className="text-xs text-primary gap-1"
          >
            Explore Companies <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {company_readiness.map((comp) => (
            <Card key={comp.company_slug} className="p-6 space-y-4 hover:border-primary/40 transition-colors">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                    {comp.tier}
                  </span>
                  <h3 className="text-lg font-bold text-foreground mt-1">
                    {comp.company_name}
                  </h3>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-black text-foreground">
                    {comp.overall_match_percentage}%
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getVerdictBadge(comp.verdict)}`}>
                    {comp.verdict}
                  </span>
                </div>
              </div>

              {/* Match Metrics */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/40 border border-border/40 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Matched Skills:</span>
                  <strong className="text-foreground font-semibold">
                    {comp.matched_skills_count} / {comp.total_required_skills} skills
                  </strong>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Verified in Test Center:</span>
                  <strong className="text-emerald-500 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {comp.verified_matches_count} verified
                  </strong>
                </div>
              </div>

              {/* Missing Skills Tags */}
              {comp.missing_skills.length > 0 && (
                <div>
                  <span className="text-[11px] font-semibold text-muted-foreground block mb-1.5">
                    Critical Missing Requirements:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {comp.missing_skills.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="text-[11px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              <div className="pt-2 border-t border-border/40 text-xs text-muted-foreground space-y-1">
                {comp.recommendations.map((rec, rIdx) => (
                  <p key={rIdx} className="flex items-start gap-1.5 leading-relaxed">
                    <span className="text-primary font-bold">•</span>
                    <span>{rec}</span>
                  </p>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Strengths & Critical Priorities Two-Column */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Candidate Strengths */}
        <Card className="p-6 border-emerald-500/20 bg-emerald-500/[0.02]">
          <h3 className="text-base font-bold text-foreground flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            Demonstrated Candidate Strengths
          </h3>
          <ul className="space-y-3 text-xs text-muted-foreground">
            {strengths.map((str, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                <span className="leading-relaxed text-foreground/90 font-medium">{str}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Actionable Priorities */}
        <Card className="p-6 border-amber-500/20 bg-amber-500/[0.02]">
          <h3 className="text-base font-bold text-foreground flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Top Action Items to Boost Readiness
          </h3>
          <ul className="space-y-3 text-xs text-muted-foreground">
            {critical_improvements.map((imp, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                <span className="leading-relaxed text-foreground/90 font-medium">{imp}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};

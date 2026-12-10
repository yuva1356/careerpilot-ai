import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  ExternalLink, 
  Bookmark, 
  BookmarkCheck, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  ArrowLeft, 
  Award, 
  Layers, 
  Compass, 
  Loader2,
  Plus
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { companyService } from '../../services/companyService';
import { profileService } from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';

export const CompanyDetailPage = () => {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const [company, setCompany] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTargeting, setIsTargeting] = useState(false);
  const [addingSkillName, setAddingSkillName] = useState(null);

  useEffect(() => {
    loadCompanyDetail();
  }, [slug]);

  const loadCompanyDetail = async () => {
    setIsLoading(true);
    try {
      const data = await companyService.getCompanyDetail(slug);
      setCompany(data);
    } catch (err) {
      console.error('Failed to load company detail:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleTarget = async () => {
    if (!company) return;
    setIsTargeting(true);
    try {
      const res = await companyService.toggleTargetCompany(company.name);
      setCompany({ ...company, is_targeted: res.is_targeted });
    } catch (err) {
      console.error('Failed to toggle target:', err);
    } finally {
      setIsTargeting(false);
    }
  };

  const handleQuickAddSkill = async (skill) => {
    setAddingSkillName(skill.skill_name);
    try {
      await profileService.addSkill({
        name: skill.skill_name,
        category: skill.category,
        proficiency: skill.minimum_proficiency,
      });
      // Reload company to see instant matched status
      await loadCompanyDetail();
    } catch (err) {
      console.error('Failed to quick add skill:', err);
    } finally {
      setAddingSkillName(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500">Loading company profile and skill matrix...</p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Company not found</h2>
        <Link to="/companies">
          <Button variant="primary">Back to Company Explorer</Button>
        </Link>
      </div>
    );
  }

  const matchPct = company.match_percentage;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Back button */}
      <div>
        <Link
          to="/companies"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explorer
        </Link>
      </div>

      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-slate-800 flex items-center justify-center font-bold text-2xl text-teal-600 dark:text-teal-400 shrink-0">
            <Building2 className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {company.name}
              </h1>
              <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                {company.tier}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {company.industry}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {company.location}
              </span>
              <span>&bull;</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {company.ctc_range}
              </span>
              {company.website && (
                <>
                  <span>&bull;</span>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    Official Portal <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <Button
              variant={company.is_targeted ? 'primary' : 'outline'}
              size="md"
              onClick={handleToggleTarget}
              isLoading={isTargeting}
              leftIcon={
                company.is_targeted ? (
                  <BookmarkCheck className="w-4 h-4" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )
              }
            >
              {company.is_targeted ? 'Targeted Company' : 'Target Company'}
            </Button>
          )}
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Overview & Hiring Stages */}
        <div className="lg:col-span-2 space-y-6">
          {/* About */}
          <Card className="p-6 space-y-3">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              About & Operations
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {company.description}
            </p>
          </Card>

          {/* Culture & Values */}
          <Card className="p-6 space-y-3">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Culture & Engineering Bar
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {company.culture_summary}
            </p>
          </Card>

          {/* Hiring Process Rounds */}
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Hiring Process & Evaluation Stages ({company.hiring_process.length} Rounds)
              </h3>
            </div>

            <div className="space-y-4">
              {company.hiring_process.map((stage) => (
                <div
                  key={stage.round_number}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border flex items-start gap-4"
                >
                  <div className="w-8 h-8 rounded-lg bg-teal-600 text-white font-mono font-bold text-sm flex items-center justify-center shrink-0">
                    R{stage.round_number}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        {stage.title}
                      </h4>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                        {stage.stage_type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {stage.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column (1 Col): Skill Gap & Required Skills Match */}
        <div className="space-y-6">
          {/* Match Scorecard */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Skill Alignment Match
                </h3>
              </div>
              {matchPct !== null && (
                <span className="font-mono text-xl font-extrabold text-teal-600 dark:text-teal-400">
                  {matchPct}%
                </span>
              )}
            </div>

            {!isAuthenticated ? (
              <div className="text-center py-4 space-y-2">
                <p className="text-xs text-slate-500">
                  Sign in and add skills to your profile to see your personal match percentage.
                </p>
                <Link to="/login">
                  <Button variant="primary" size="sm">Sign In</Button>
                </Link>
              </div>
            ) : (
              <>
                {/* Progress bar */}
                <div className="w-full bg-slate-100 dark:bg-dark-surface rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${matchPct || 0}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-center pt-1">
                  <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-300 block">
                      Matched
                    </span>
                    <span className="text-lg font-bold font-mono text-emerald-800 dark:text-emerald-200">
                      {company.matched_skills_count}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                    <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-300 block">
                      Missing / Gaps
                    </span>
                    <span className="text-lg font-bold font-mono text-rose-800 dark:text-rose-200">
                      {company.missing_skills_count}
                    </span>
                  </div>
                </div>
              </>
            )}
          </Card>

          {/* Required Skills Matrix */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Required Skill Standards
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400 font-bold">
                {company.required_skills.length} Skills
              </span>
            </div>

            <div className="space-y-3">
              {company.required_skills.map((s) => (
                <div
                  key={s.skill_name}
                  className="p-3 rounded-xl border border-slate-200/80 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surface space-y-2 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {s.skill_name}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      Req: {s.minimum_proficiency}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                    {/* Student match status */}
                    <div className="flex items-center gap-1.5">
                      {s.student_status === 'matched' ? (
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Matched ({s.student_level})
                        </span>
                      ) : s.student_status === 'needs_upgrade' ? (
                        <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-[11px]">
                          <AlertCircle className="w-3.5 h-3.5" /> Upgrade ({s.student_level} &rarr; {s.minimum_proficiency})
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-rose-500 font-bold text-[11px]">
                          <AlertCircle className="w-3.5 h-3.5" /> Missing
                        </span>
                      )}
                    </div>

                    {/* Quick Add Button if missing */}
                    {isAuthenticated && s.student_status === 'missing' && (
                      <button
                        type="button"
                        onClick={() => handleQuickAddSkill(s)}
                        disabled={addingSkillName === s.skill_name}
                        className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-0.5"
                      >
                        {addingSkillName === s.skill_name ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Plus className="w-3 h-3" />
                        )}
                        Add to Profile
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

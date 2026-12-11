import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { profileService } from '../../services/profileService';

const ROLE_OPTIONS = [
  'Software Development Engineer',
  'Full Stack Developer',
  'Backend Engineer',
  'Frontend Developer',
  'Data Scientist',
  'DevOps / Cloud Engineer',
];

const COMPANY_OPTIONS = [
  'Google',
  'Amazon',
  'Microsoft',
  'Atlassian',
  'Razorpay',
  'Uber',
  'Adobe',
  'TCS Digital',
];

const QUICK_SKILLS = [
  { name: 'Data Structures & Algorithms', category: 'Core CS' },
  { name: 'Python', category: 'Programming' },
  { name: 'JavaScript', category: 'Programming' },
  { name: 'React', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'SQL', category: 'Database' },
  { name: 'System Design', category: 'System Design' },
  { name: 'AWS', category: 'Cloud & DevOps' },
];

export const OnboardingBanner = ({ initialCompanies = [], onComplete, onDismiss }) => {
  const [selectedRoles, setSelectedRoles] = useState(['Software Development Engineer']);
  const [selectedCompanies, setSelectedCompanies] = useState(
    initialCompanies.length ? initialCompanies : ['Google', 'Amazon']
  );
  const [selectedSkills, setSelectedSkills] = useState(['Data Structures & Algorithms', 'Python', 'SQL']);
  const [collegeOrStatus, setCollegeOrStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const toggleItem = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const handleSave = async () => {
    setError('');
    if (selectedRoles.length === 0 || selectedCompanies.length === 0) {
      setError('Pick at least one target role and one target company.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        career_goals: { target_roles: selectedRoles },
        target_companies: selectedCompanies,
      };
      if (collegeOrStatus.trim()) {
        payload.academic = { college_name: collegeOrStatus.trim(), degree: 'B.Tech' };
      }
      await profileService.updateProfile(payload);

      for (const skillName of selectedSkills) {
        const meta = QUICK_SKILLS.find((s) => s.name === skillName);
        try {
          await profileService.addSkill({
            name: skillName,
            category: meta?.category || 'Programming',
            proficiency: 'intermediate',
          });
        } catch {
          // Ignore duplicate skill errors during quick onboarding
        }
      }

      localStorage.setItem('cp_onboarding_done', 'true');
      onComplete?.();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not save preferences right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6 border-teal-500/30 bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/40 dark:from-teal-950/30 dark:via-dark-card dark:to-slate-900 shadow-lg relative">
      <button
        type="button"
        onClick={onDismiss}
        title="Dismiss setup"
        className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-2.5 mb-4 pr-8">
        <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Quick 30-Second Setup — Personalize Your CareerPilot
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tailor your Skill Gap, Roadmap, and AI Coach to your exact goals.
          </p>
        </div>
      </div>

      {error && (
        <p className="mb-3 text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">1. Target Role(s)</p>
          <div className="flex flex-wrap gap-1.5">
            {ROLE_OPTIONS.map((role) => {
              const active = selectedRoles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => toggleItem(selectedRoles, setSelectedRoles, role)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white dark:bg-dark-surface text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">2. Target Companies</p>
          <div className="flex flex-wrap gap-1.5">
            {COMPANY_OPTIONS.map((comp) => {
              const active = selectedCompanies.includes(comp);
              return (
                <button
                  key={comp}
                  type="button"
                  onClick={() => toggleItem(selectedCompanies, setSelectedCompanies, comp)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-dark-surface text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {comp}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">3. Current Skills &amp; College</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SKILLS.map((sk) => {
              const active = selectedSkills.includes(sk.name);
              return (
                <button
                  key={sk.name}
                  type="button"
                  onClick={() => toggleItem(selectedSkills, setSelectedSkills, sk.name)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors flex items-center gap-1 ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-dark-surface text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {active && <CheckCircle2 className="w-3 h-3" />}
                  {sk.name}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={collegeOrStatus}
            onChange={(e) => setCollegeOrStatus(e.target.value)}
            placeholder="College or 'Job Seeker' (optional)"
            className="w-full mt-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-surface px-3 py-1.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onDismiss}>
          Skip for now
        </Button>
        <Button
          variant="primary"
          size="sm"
          isLoading={saving}
          onClick={handleSave}
          rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
        >
          Save &amp; Personalize
        </Button>
      </div>
    </Card>
  );
};

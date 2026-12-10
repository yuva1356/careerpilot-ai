import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Target, 
  Building2, 
  Award, 
  Save, 
  Plus, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  Code2,
  Briefcase
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { ProfileCompletionBar } from '../../components/profile/ProfileCompletionBar';
import { SkillBadge } from '../../components/profile/SkillBadge';
import { AddSkillModal } from '../../components/profile/AddSkillModal';
import { profileService } from '../../services/profileService';

export const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [activeTab, setActiveTab] = useState('academic'); // 'academic', 'goals', 'companies', 'skills'
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [newCompanyInput, setNewCompanyInput] = useState('');

  // Form states
  const [academic, setAcademic] = useState({
    college_name: '',
    degree: '',
    branch: '',
    graduation_year: '',
    cgpa: '',
  });

  const [personal, setPersonal] = useState({
    phone: '',
    city: '',
    state: '',
    linkedin_url: '',
    github_url: '',
    portfolio_url: '',
  });

  const [careerGoals, setCareerGoals] = useState({
    primary_goal: '',
    target_roles: [],
    expected_ctc_min: '',
  });

  const [targetCompanies, setTargetCompanies] = useState([]);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [profData, metaData] = await Promise.all([
        profileService.getProfile(),
        profileService.getMetadata(),
      ]);
      setProfile(profData);
      setMetadata(metaData);

      // Hydrate forms
      if (profData.academic) setAcademic({ ...academic, ...profData.academic });
      if (profData.personal) setPersonal({ ...personal, ...profData.personal });
      if (profData.career_goals) {
        setCareerGoals({
          primary_goal: profData.career_goals.primary_goal || '',
          target_roles: profData.career_goals.target_roles || [],
          expected_ctc_min: profData.career_goals.expected_ctc_min || '',
        });
      }
      if (profData.target_companies) setTargetCompanies(profData.target_companies);
    } catch (err) {
      setErrorMessage(err.response?.data?.detail || 'Failed to load student profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage('');

    try {
      const payload = {
        academic: {
          college_name: academic.college_name,
          degree: academic.degree,
          branch: academic.branch,
          graduation_year: academic.graduation_year ? parseInt(academic.graduation_year, 10) : null,
          cgpa: academic.cgpa !== '' && academic.cgpa !== null ? parseFloat(academic.cgpa) : null,
        },
        personal: {
          ...personal,
        },
        career_goals: {
          primary_goal: careerGoals.primary_goal,
          target_roles: careerGoals.target_roles,
          expected_ctc_min: careerGoals.expected_ctc_min ? parseFloat(careerGoals.expected_ctc_min) : null,
        },
        target_companies: targetCompanies,
      };

      const updated = await profileService.updateProfile(payload);
      setProfile(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setErrorMessage(err.response?.data?.detail || 'Failed to update profile settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSkill = async (skillData) => {
    const updated = await profileService.addSkill(skillData);
    setProfile(updated);
  };

  const handleRemoveSkill = async (skillName) => {
    const updated = await profileService.removeSkill(skillName);
    setProfile(updated);
  };

  const handleUpdateProficiency = async (skillName, proficiency) => {
    const updated = await profileService.updateSkillProficiency(skillName, proficiency);
    setProfile(updated);
  };

  const toggleTargetCompany = (comp) => {
    if (targetCompanies.includes(comp)) {
      setTargetCompanies(targetCompanies.filter((c) => c !== comp));
    } else {
      setTargetCompanies([...targetCompanies, comp]);
    }
  };

  const handleAddCustomCompany = (e) => {
    e?.preventDefault();
    if (newCompanyInput.trim() && !targetCompanies.includes(newCompanyInput.trim())) {
      setTargetCompanies([...targetCompanies, newCompanyInput.trim()]);
      setNewCompanyInput('');
    }
  };

  const toggleTargetRole = (role) => {
    if (careerGoals.target_roles.includes(role)) {
      setCareerGoals({
        ...careerGoals,
        target_roles: careerGoals.target_roles.filter((r) => r !== role),
      });
    } else {
      setCareerGoals({
        ...careerGoals,
        target_roles: [...careerGoals.target_roles, role],
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium tracking-wide">Loading student profile...</p>
      </div>
    );
  }

  const tabs = [
    { id: 'academic', label: 'Academic & Links', icon: GraduationCap },
    { id: 'goals', label: 'Career Goals', icon: Target },
    { id: 'companies', label: 'Target Companies', icon: Building2 },
    { id: 'skills', label: 'Skills Inventory', icon: Award, count: profile?.skills?.length || 0 },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Profile Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-400 text-white flex items-center justify-center font-bold text-2xl shadow-md">
            {profile?.full_name ? profile.full_name[0] : 'S'}
          </div>
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {profile?.full_name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {profile?.email} &bull;{' '}
              <span className="font-semibold text-teal-600 dark:text-teal-400">
                {academic.degree || 'Degree Pending'} {academic.branch ? `in ${academic.branch}` : ''}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saveSuccess && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in">
              <CheckCircle2 className="w-4 h-4" /> Changes Saved
            </span>
          )}
          <Button
            variant="primary"
            size="md"
            onClick={handleSaveProfile}
            isLoading={isSaving}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Profile
          </Button>
        </div>
      </div>

      {/* Profile Readiness Index Bar */}
      <ProfileCompletionBar completion={profile?.completion} />

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-dark-border pb-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all shrink-0 ${
                isActive
                  ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Area */}
      <Card className="p-6 sm:p-8">
        {/* TAB 1: ACADEMIC & CONTACT */}
        {activeTab === 'academic' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              Academic Background
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="College / University Name"
                placeholder="e.g. National Institute of Technology, Trichy"
                value={academic.college_name}
                onChange={(e) => setAcademic({ ...academic, college_name: e.target.value })}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Degree
                </label>
                <select
                  value={academic.degree}
                  onChange={(e) => setAcademic({ ...academic, degree: e.target.value })}
                  className="w-full text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-dark-surface p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="">Select Degree...</option>
                  {metadata?.degrees?.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Department / Branch
                </label>
                <select
                  value={academic.branch}
                  onChange={(e) => setAcademic({ ...academic, branch: e.target.value })}
                  className="w-full text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-dark-surface p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="">Select Branch...</option>
                  {metadata?.branches?.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Graduation Year"
                  type="number"
                  placeholder="2026"
                  value={academic.graduation_year || ''}
                  onChange={(e) => setAcademic({ ...academic, graduation_year: e.target.value })}
                />
                <Input
                  label="Current CGPA (out of 10)"
                  type="number"
                  step="0.01"
                  placeholder="8.75"
                  value={academic.cgpa !== null && academic.cgpa !== undefined ? academic.cgpa : ''}
                  onChange={(e) => setAcademic({ ...academic, cgpa: e.target.value })}
                />
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 pt-4">
              Contact & Career Links
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Phone Number"
                placeholder="+91 9876543210"
                value={personal.phone}
                onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
              />
              <Input
                label="City"
                placeholder="Bengaluru"
                value={personal.city}
                onChange={(e) => setPersonal({ ...personal, city: e.target.value })}
              />
              <Input
                label="State"
                placeholder="Karnataka"
                value={personal.state}
                onChange={(e) => setPersonal({ ...personal, state: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="LinkedIn Profile URL"
                placeholder="https://linkedin.com/in/username"
                value={personal.linkedin_url}
                onChange={(e) => setPersonal({ ...personal, linkedin_url: e.target.value })}
              />
              <Input
                label="GitHub Profile URL"
                placeholder="https://github.com/username"
                value={personal.github_url}
                onChange={(e) => setPersonal({ ...personal, github_url: e.target.value })}
              />
              <Input
                label="Personal Portfolio URL"
                placeholder="https://myportfolio.dev"
                value={personal.portfolio_url}
                onChange={(e) => setPersonal({ ...personal, portfolio_url: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* TAB 2: CAREER GOALS */}
        {activeTab === 'goals' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              Placement Objectives
            </h3>

            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Primary Placement Goal / Statement
              </label>
              <textarea
                rows={3}
                value={careerGoals.primary_goal}
                onChange={(e) => setCareerGoals({ ...careerGoals, primary_goal: e.target.value })}
                placeholder="e.g. Secure an SDE-1 role at a top-tier product organization or hyper-growth startup specializing in backend distributed systems."
                className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-dark-surface p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Target Roles
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {metadata?.common_roles?.map((role) => {
                  const isSelected = careerGoals.target_roles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => toggleTargetRole(role)}
                      className={`p-2.5 rounded-lg border text-xs font-medium text-left flex items-center justify-between transition-colors ${
                        isSelected
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 font-bold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      <span>{role}</span>
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="max-w-xs">
              <Input
                label="Target Minimum Package (LPA / CTC in Lakhs)"
                type="number"
                step="0.5"
                placeholder="e.g. 12"
                value={careerGoals.expected_ctc_min || ''}
                onChange={(e) => setCareerGoals({ ...careerGoals, expected_ctc_min: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* TAB 3: TARGET COMPANIES */}
        {activeTab === 'companies' && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Select Dream & Target Companies
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Your selected companies configure the benchmark skill matrix for your customized roadmap and skill-gap radar.
              </p>
            </div>

            {/* Predefined company chips */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Popular Placement Companies:
              </span>
              <div className="flex flex-wrap gap-2">
                {metadata?.popular_companies?.map((comp) => {
                  const isSelected = targetCompanies.includes(comp);
                  return (
                    <button
                      key={comp}
                      type="button"
                      onClick={() => toggleTargetCompany(comp)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        isSelected
                          ? 'border-teal-500 bg-teal-600 text-white shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-dark-surface text-slate-700 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{comp}</span>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 ml-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom company input */}
            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Add Other Company
              </label>
              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  placeholder="e.g. Razorpay, Swiggy, Zerodha"
                  value={newCompanyInput}
                  onChange={(e) => setNewCompanyInput(e.target.value)}
                  className="flex-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-dark-surface px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
                <Button variant="secondary" size="sm" onClick={handleAddCustomCompany}>
                  Add
                </Button>
              </div>
            </div>

            {/* Selected Companies List */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Selected Target Companies ({targetCompanies.length}):
              </span>
              <div className="flex flex-wrap gap-2 mt-3">
                {targetCompanies.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No target companies selected yet. Select at least 2 above.</p>
                ) : (
                  targetCompanies.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs font-bold text-teal-800 dark:text-teal-300"
                    >
                      <Building2 className="w-3 h-3 text-teal-600" />
                      {c}
                      <button
                        onClick={() => toggleTargetCompany(c)}
                        className="ml-1 hover:text-rose-500"
                        title="Remove"
                      >
                        &times;
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SKILLS INVENTORY */}
        {activeTab === 'skills' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Technical & Placement Skill Inventory
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Rate your current proficiency. Verification assessments will be unlocked in Module 9.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsSkillModalOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add Skill
              </Button>
            </div>

            {/* Categorized Skills Grid */}
            {profile?.skills?.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 mx-auto flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No skills added yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Add at least 3 skills to initialize your skill gap radar and personalized roadmaps.
                </p>
                <Button variant="outline" size="sm" onClick={() => setIsSkillModalOpen(true)}>
                  Add Your First Skill
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {[
                  { key: 'languages', title: 'Programming Languages' },
                  { key: 'frameworks', title: 'Frameworks & Libraries' },
                  { key: 'databases', title: 'Databases & Storage' },
                  { key: 'tools', title: 'Developer Tools & Cloud' },
                  { key: 'core_cs', title: 'Core Computer Science' },
                  { key: 'soft_skills', title: 'Placement & Soft Skills' },
                ].map((cat) => {
                  const catSkills = (profile?.skills || []).filter((s) => s.category === cat.key);
                  if (catSkills.length === 0) return null;

                  return (
                    <div key={cat.key} className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        {cat.title} ({catSkills.length})
                      </h4>
                      <div className="flex flex-wrap gap-2.5">
                        {catSkills.map((sk) => (
                          <SkillBadge
                            key={sk.name}
                            skill={sk}
                            onUpdateProficiency={handleUpdateProficiency}
                            onDelete={handleRemoveSkill}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Add Skill Modal */}
      <AddSkillModal
        isOpen={isSkillModalOpen}
        onClose={() => setIsSkillModalOpen(false)}
        onAddSkill={handleAddSkill}
        metadata={metadata}
        existingSkills={profile?.skills || []}
      />
    </div>
  );
};

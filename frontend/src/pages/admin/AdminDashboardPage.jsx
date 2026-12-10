import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Building2, 
  ShieldCheck, 
  Award, 
  Flame, 
  Search, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp, 
  Target, 
  BookOpen, 
  UserCheck,
  X
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { companyService } from '../../services/companyService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';

export const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('candidates'); // 'candidates' | 'companies'
  const [stats, setStats] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Create Company Modal
  const [showAddCompanyModal, setShowAddCompanyModal] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: '',
    tier: 'Tier 1 Product',
    industry: 'Technology',
    description: '',
    required_skills_str: 'Data Structures & Algorithms, System Design, SQL'
  });
  const [submittingCompany, setSubmittingCompany] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsData, studentsData, companiesData] = await Promise.all([
        adminService.getStats(),
        adminService.listStudents(),
        companyService.getCompanies()
      ]);
      setStats(statsData);
      setCandidates(studentsData);
      setCompanies(companiesData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setError(err.response?.data?.detail || 'Failed to load admin dashboard. Admin privileges required.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchStudents = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    try {
      const data = await adminService.listStudents({ search: q });
      setCandidates(data);
    } catch (err) {
      console.error('Failed to filter students:', err);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      setSubmittingCompany(true);
      const skillsArray = newCompany.required_skills_str
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, proficiency: 'intermediate' }));

      await adminService.createCompany({
        name: newCompany.name,
        tier: newCompany.tier,
        industry: newCompany.industry,
        description: newCompany.description,
        required_skills: skillsArray
      });

      setShowAddCompanyModal(false);
      setNewCompany({
        name: '',
        tier: 'Tier 1 Product',
        industry: 'Technology',
        description: '',
        required_skills_str: 'Data Structures & Algorithms, System Design, SQL'
      });
      // Refresh
      const updatedCompanies = await companyService.getCompanies();
      setCompanies(updatedCompanies);
      const updatedStats = await adminService.getStats();
      setStats(updatedStats);
    } catch (err) {
      console.error('Failed to create company:', err);
      alert(err.response?.data?.detail || 'Failed to create company.');
    } finally {
      setSubmittingCompany(false);
    }
  };

  const handleDeleteCompany = async (slug, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      await adminService.deleteCompany(slug);
      setCompanies((prev) => prev.filter((c) => c.slug !== slug));
      const updatedStats = await adminService.getStats();
      setStats(updatedStats);
    } catch (err) {
      console.error('Failed to delete company:', err);
      alert('Failed to delete company.');
    }
  };

  const getTierColor = (score) => {
    if (score >= 85) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 70) return 'text-teal-500 bg-teal-500/10 border-teal-500/20';
    if (score >= 50) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground font-medium">Aggregating cohort intelligence & stats...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-2xl border border-destructive/20 bg-destructive/5 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
        <h3 className="text-lg font-bold text-foreground">Access Restricted</h3>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button onClick={loadData} variant="outline">Retry Access</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/15 via-background to-secondary/10 border border-border p-6 lg:p-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 border border-primary/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            University Placement Command Center
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Admin & Cohort Analytics
          </h1>
          <p className="mt-2 text-base text-muted-foreground leading-relaxed">
            Monitor institutional placement metrics, track candidate readiness percentiles, verify skill achievements, 
            and manage corporate recruitment benchmarks.
          </p>
        </div>
      </div>

      {/* Cohort Stats Strip */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="p-4">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
              <Users className="w-3.5 h-3.5 text-primary" /> Total Candidates
            </span>
            <div className="text-2xl font-black text-foreground">{stats.total_students}</div>
          </Card>

          <Card className="p-4">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
              <Target className="w-3.5 h-3.5 text-teal-500" /> Avg Cohort Readiness
            </span>
            <div className="text-2xl font-black text-foreground">{stats.avg_readiness_score}%</div>
          </Card>

          <Card className="p-4">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Verified Skills
            </span>
            <div className="text-2xl font-black text-foreground">{stats.total_verified_skills}</div>
          </Card>

          <Card className="p-4">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
              <Award className="w-3.5 h-3.5 text-amber-500" /> Test Attempts
            </span>
            <div className="text-2xl font-black text-foreground">{stats.total_attempts}</div>
          </Card>

          <Card className="p-4 col-span-2 md:col-span-1">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
              <Flame className="w-3.5 h-3.5 text-rose-500" /> Active Streaks
            </span>
            <div className="text-2xl font-black text-foreground">{stats.active_streaks_count}</div>
          </Card>
        </div>
      )}

      {/* Tabs Row */}
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('candidates')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeTab === 'candidates'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            Candidate Cohort Roster ({candidates.length})
          </button>
          <button
            onClick={() => setActiveTab('companies')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              activeTab === 'companies'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
            }`}
          >
            Corporate Hiring Catalog ({companies.length})
          </button>
        </div>

        {activeTab === 'companies' && (
          <Button
            size="sm"
            variant="primary"
            onClick={() => setShowAddCompanyModal(true)}
            className="gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Target Company
          </Button>
        )}
      </div>

      {/* Tab 1: Candidate Roster */}
      {activeTab === 'candidates' && (
        <div className="space-y-4">
          <div className="max-w-md relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate by name or email..."
              value={searchQuery}
              onChange={handleSearchStudents}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 border-b border-border/60 text-muted-foreground uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="p-3.5">Candidate</th>
                    <th className="p-3.5">Institution & Degree</th>
                    <th className="p-3.5">Target Roles</th>
                    <th className="p-3.5 text-center">Verified Skills</th>
                    <th className="p-3.5 text-center">Readiness Index</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {candidates.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-3.5">
                        <div className="font-bold text-foreground">{c.full_name}</div>
                        <div className="text-muted-foreground text-[11px]">{c.email}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="text-foreground font-medium">{c.college_name}</div>
                        <div className="text-muted-foreground text-[11px]">{c.degree}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1">
                          {c.target_roles.slice(0, 2).map((r, rIdx) => (
                            <span key={rIdx} className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[10px]">
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-500">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {c.verified_skills_count}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2.5 py-1 rounded-full font-bold border text-[11px] ${getTierColor(c.readiness_score)}`}>
                          {c.readiness_score}% • {c.readiness_tier}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedCandidate(c)}
                          className="text-xs text-primary"
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Companies Management */}
      {activeTab === 'companies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((comp) => (
            <Card key={comp.slug} className="p-5 flex flex-col justify-between hover:border-primary/40 transition-colors">
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {comp.tier}
                    </span>
                    <h3 className="text-base font-bold text-foreground mt-1">
                      {comp.name}
                    </h3>
                  </div>
                  <button
                    onClick={() => handleDeleteCompany(comp.slug, comp.name)}
                    className="p-1 text-muted-foreground hover:text-rose-500 transition-colors"
                    title="Delete company"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                  {comp.description || 'Target placement partner company.'}
                </p>

                <div className="pt-2 border-t border-border/40 text-xs">
                  <span className="text-muted-foreground text-[11px] block mb-1">
                    Required Core Skills ({comp.required_skills?.length || 0}):
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {comp.required_skills?.slice(0, 4).map((s, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                        {s.name}
                      </span>
                    ))}
                    {(comp.required_skills?.length || 0) > 4 && (
                      <span className="text-[10px] px-1.5 py-0.5 text-muted-foreground">
                        +{comp.required_skills.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Add New Company */}
      {showAddCompanyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="max-w-lg w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-lg font-bold text-foreground">Add Target Company Profile</h3>
              <button
                onClick={() => setShowAddCompanyModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={newCompany.name}
                  onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                  placeholder="e.g. Netflix, Stripe, Adobe"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">Tier Category</label>
                  <select
                    value={newCompany.tier}
                    onChange={(e) => setNewCompany({ ...newCompany, tier: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                  >
                    <option value="Tier 1 Product">Tier 1 Product</option>
                    <option value="Tier 2 Product">Tier 2 Product</option>
                    <option value="High Growth Startup">High Growth Startup</option>
                    <option value="Service Based">Service Based</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">Industry</label>
                  <input
                    type="text"
                    value={newCompany.industry}
                    onChange={(e) => setNewCompany({ ...newCompany, industry: e.target.value })}
                    placeholder="e.g. FinTech, Cloud, E-Commerce"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Brief Description</label>
                <textarea
                  rows={2}
                  value={newCompany.description}
                  onChange={(e) => setNewCompany({ ...newCompany, description: e.target.value })}
                  placeholder="Company mission and engineering hiring focus..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Required Core Skills (comma-separated)
                </label>
                <input
                  type="text"
                  required
                  value={newCompany.required_skills_str}
                  onChange={(e) => setNewCompany({ ...newCompany, required_skills_str: e.target.value })}
                  placeholder="e.g. Data Structures & Algorithms, System Design, SQL, Docker"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/40">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddCompanyModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submittingCompany}
                >
                  {submittingCompany && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  Save Company
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Modal: Candidate Details Inspector */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="max-w-lg w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">{selectedCandidate.full_name}</h3>
                <span className="text-xs text-muted-foreground">{selectedCandidate.email}</span>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 border border-border/40 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-muted-foreground block text-[11px]">College:</span>
                  <strong className="text-foreground">{selectedCandidate.college_name}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Degree:</span>
                  <strong className="text-foreground">{selectedCandidate.degree}</strong>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/20">
                <div>
                  <span className="text-xs font-bold text-foreground block">Placement Readiness Index</span>
                  <span className="text-[11px] text-muted-foreground">Status: {selectedCandidate.readiness_tier}</span>
                </div>
                <span className="text-2xl font-black text-primary">{selectedCandidate.readiness_score}%</span>
              </div>

              <div>
                <span className="text-muted-foreground block font-semibold mb-1">Target Companies:</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCandidate.target_companies?.map((c, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-muted text-foreground font-medium">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-muted-foreground block font-semibold mb-1">Verified Technical Skills:</span>
                <div className="flex items-center gap-1 text-emerald-500 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{selectedCandidate.verified_skills_count} skills verified via diagnostic assessments</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border/40 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setSelectedCandidate(null)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

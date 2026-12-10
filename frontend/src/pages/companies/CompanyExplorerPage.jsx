import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  Sparkles, 
  Bookmark, 
  BookmarkCheck, 
  ArrowUpDown, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { CompanyCard } from '../../components/company/CompanyCard';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { companyService } from '../../services/companyService';
import { useAuth } from '../../context/AuthContext';

export const CompanyExplorerPage = () => {
  const { isAuthenticated } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [filters, setFilters] = useState({ industries: [], tiers: [] });
  const [search, setSearch] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [selectedTier, setSelectedTier] = useState('All');
  const [sortBy, setSortBy] = useState('match'); // 'match', 'name', 'skills'
  const [onlyTargeted, setOnlyTargeted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isTargetingId, setIsTargetingId] = useState(null);

  useEffect(() => {
    loadFilters();
    loadCompanies();
  }, []);

  const loadFilters = async () => {
    try {
      const f = await companyService.getFilters();
      setFilters(f);
    } catch (err) {
      console.error('Failed to load company filters:', err);
    }
  };

  const loadCompanies = async () => {
    setIsLoading(true);
    try {
      const data = await companyService.getCompanies({
        search: search || undefined,
        industry: selectedIndustry !== 'All' ? selectedIndustry : undefined,
        tier: selectedTier !== 'All' ? selectedTier : undefined,
      });
      setCompanies(data);
    } catch (err) {
      console.error('Failed to load companies:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger search on enter or when filters change
  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    loadCompanies();
  };

  const handleToggleTarget = async (companyName) => {
    setIsTargetingId(companyName);
    try {
      const res = await companyService.toggleTargetCompany(companyName);
      setCompanies((prev) =>
        prev.map((c) => (c.name === companyName ? { ...c, is_targeted: res.is_targeted } : c))
      );
    } catch (err) {
      console.error('Failed to toggle target company:', err);
    } finally {
      setIsTargetingId(null);
    }
  };

  // Filter & Sort client-side for fast interactivity
  let filtered = [...companies];
  if (onlyTargeted) {
    filtered = filtered.filter((c) => c.is_targeted);
  }

  filtered.sort((a, b) => {
    if (sortBy === 'match') {
      const mA = a.match_percentage || 0;
      const mB = b.match_percentage || 0;
      return mB - mA;
    }
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'skills') {
      return b.skill_count - a.skill_count;
    }
    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-bold uppercase tracking-wider">
          <Building2 className="w-3.5 h-3.5" />
          Hiring Standards & Benchmark Matrix
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Explore Target Placement Companies
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Discover vetted hiring stages, required skill benchmarks, and see your personal real-time Match Percentage.
        </p>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border shadow-xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search by company name, role (e.g. SDE), or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-dark-surface pl-10 pr-4 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
          <Button type="submit" variant="primary" size="md">
            Search
          </Button>
        </form>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Industry tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 mr-1">Industry:</span>
            {['All', ...filters.industries].map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => {
                  setSelectedIndustry(ind);
                  setTimeout(loadCompanies, 0);
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                  selectedIndustry === ind
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>

          {/* Controls: Tier, Sort, Targeted */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedTier}
              onChange={(e) => {
                setSelectedTier(e.target.value);
                setTimeout(loadCompanies, 0);
              }}
              className="text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-dark-surface px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              <option value="All">All Tiers</option>
              {filters.tiers.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-dark-surface px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              <option value="match">Sort by Skill Match</option>
              <option value="name">Sort by Name (A-Z)</option>
              <option value="skills">Sort by Required Skills</option>
            </select>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setOnlyTargeted(!onlyTargeted)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border flex items-center gap-1.5 transition-colors ${
                  onlyTargeted
                    ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-700 dark:text-teal-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Targeted Only
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid of Companies */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
          <p className="text-xs text-slate-500">Loading verified company benchmarks...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 space-y-3 bg-white dark:bg-dark-card rounded-2xl border border-slate-200/80 dark:border-dark-border">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-dark-surface text-slate-400 mx-auto flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">No matching companies found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query, clearing filters, or browsing all industries.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch('');
              setSelectedIndustry('All');
              setSelectedTier('All');
              setOnlyTargeted(false);
              setTimeout(loadCompanies, 0);
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              onToggleTarget={handleToggleTarget}
              isTargeting={isTargetingId === company.name}
            />
          ))}
        </div>
      )}
    </div>
  );
};

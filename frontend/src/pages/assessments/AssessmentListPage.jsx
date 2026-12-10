import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Search, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles,
  Loader2,
  AlertCircle,
  Filter
} from 'lucide-react';
import { assessmentService } from '../../services/assessmentService';
import { AssessmentCard } from '../../components/assessments/AssessmentCard';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const AssessmentListPage = () => {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await assessmentService.listAssessments();
      setAssessments(data);
    } catch (err) {
      console.error('Failed to load assessments:', err);
      setError('Unable to load skill assessments. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', label: 'All Domains' },
    { id: 'core_cs', label: 'Core CS' },
    { id: 'database', label: 'Database' },
    { id: 'system_design', label: 'System Design' },
    { id: 'aptitude', label: 'Aptitude' },
  ];

  const filteredAssessments = assessments.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.skill_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalCount = assessments.length;
  const verifiedCount = assessments.filter(a => a.user_passed).length;
  const attemptedCount = assessments.filter(a => a.user_best_score !== null && a.user_best_score !== undefined).length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-background to-secondary/10 border border-border p-6 lg:p-8">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 border border-primary/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            Standardized Skill Verification
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Assessment Center
          </h1>
          <p className="mt-2 text-base text-muted-foreground leading-relaxed">
            Validate your engineering depth with timed diagnostic tests. Passing scores (≥70%) automatically grant 
            <strong className="text-foreground"> Verified Skill Badges </strong> on your profile and boost your Placement Readiness index.
          </p>
        </div>

        {/* Quick Stats Strip */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border/40 max-w-xl">
          <div className="flex flex-col">
            <span className="text-2xl font-black text-foreground">{totalCount}</span>
            <span className="text-xs text-muted-foreground">Available Tests</span>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black text-primary">{attemptedCount}</span>
            <span className="text-xs text-muted-foreground">Attempted</span>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black text-emerald-500">{verifiedCount}</span>
            <span className="text-xs text-muted-foreground">Verified Skills</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by topic, skill (e.g., DSA, SQL)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{error}</span>
          <Button size="sm" variant="outline" onClick={loadAssessments} className="ml-auto">
            Retry
          </Button>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <span className="text-sm text-muted-foreground">Loading assessments...</span>
        </div>
      ) : filteredAssessments.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border/60">
          <Award className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground">No assessments found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search query or selecting a different category filter.
          </p>
          {(searchQuery || selectedCategory !== 'all') && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssessments.map((assessment) => (
            <AssessmentCard key={assessment.id} assessment={assessment} />
          ))}
        </div>
      )}
    </div>
  );
};

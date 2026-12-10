import React, { useState } from 'react';
import { X, Plus, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

export const AddSkillModal = ({ isOpen, onClose, onAddSkill, metadata, existingSkills = [] }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('languages');
  const [proficiency, setProficiency] = useState('intermediate');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const existingNames = new Set(existingSkills.map((s) => s.name.toLowerCase()));
  const suggestedForCategory = (metadata?.suggested_skills?.[category] || []).filter(
    (s) => !existingNames.has(s.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please provide a skill name');
      return;
    }
    if (existingNames.has(name.trim().toLowerCase())) {
      setError(`'${name.trim()}' is already in your skills inventory.`);
      return;
    }

    setIsLoading(true);
    try {
      await onAddSkill({
        name: name.trim(),
        category,
        proficiency,
      });
      setName('');
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add skill. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickSuggestion = (suggestedName) => {
    setName(suggestedName);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Add New Skill</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-dark-surface p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="languages">Programming Languages</option>
              <option value="frameworks">Frameworks & Libraries</option>
              <option value="databases">Databases & Storage</option>
              <option value="tools">Developer Tools & Cloud</option>
              <option value="core_cs">Core Computer Science</option>
              <option value="soft_skills">Soft & Placement Skills</option>
            </select>
          </div>

          <Input
            label="Skill Name"
            placeholder="e.g. Docker, React, DSA, PostgreSQL"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* Quick Suggestions */}
          {suggestedForCategory.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-teal-500" /> Suggested in this category:
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                {suggestedForCategory.slice(0, 8).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handlePickSuggestion(s)}
                    className="text-[11px] px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-dark-surface hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 text-slate-600 dark:text-slate-300 transition-colors"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Proficiency Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setProficiency(lvl)}
                  className={`p-2 rounded-lg border text-xs capitalize font-medium transition-all ${
                    proficiency === lvl
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
              Add to Profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

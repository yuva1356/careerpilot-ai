import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  Award, 
  ArrowRight, 
  Play, 
  RotateCcw,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export const AssessmentCard = ({ assessment }) => {
  const navigate = useNavigate();
  const {
    slug,
    title,
    skill_name,
    category,
    description,
    difficulty,
    duration_minutes,
    passing_percentage,
    question_count,
    user_best_score,
    user_passed
  } = assessment;

  const getDifficultyBadge = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'beginner':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'advanced':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      case 'intermediate':
      default:
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    }
  };

  return (
    <Card className="flex flex-col justify-between hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 group relative overflow-hidden">
      {user_passed && (
        <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-sm">
          <ShieldCheck className="w-3 h-3" />
          VERIFIED
        </div>
      )}

      <div>
        {/* Category & Difficulty Row */}
        <div className="flex items-center gap-2 mb-3 pr-16">
          <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {category?.replace('_', ' ') || 'Technical'}
          </span>
          <span className={`text-[11px] font-semibold capitalize px-2.5 py-0.5 rounded-full border ${getDifficultyBadge(difficulty)}`}>
            {difficulty}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
          {title}
        </h3>
        <p className="text-xs font-medium text-muted-foreground mt-0.5 mb-3">
          Verifies: <span className="text-foreground font-semibold">{skill_name}</span>
        </p>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
          {description}
        </p>

        {/* Stats Strip */}
        <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-muted/40 border border-border/40 text-center mb-4">
          <div>
            <div className="text-xs font-bold text-foreground flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              {duration_minutes}m
            </div>
            <span className="text-[10px] text-muted-foreground">Duration</span>
          </div>
          <div>
            <div className="text-xs font-bold text-foreground flex items-center justify-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-muted-foreground" />
              {question_count}
            </div>
            <span className="text-[10px] text-muted-foreground">Questions</span>
          </div>
          <div>
            <div className="text-xs font-bold text-foreground flex items-center justify-center gap-1">
              <Award className="w-3.5 h-3.5 text-muted-foreground" />
              {passing_percentage}%
            </div>
            <span className="text-[10px] text-muted-foreground">Pass Mark</span>
          </div>
        </div>
      </div>

      {/* Footer / CTA */}
      <div className="pt-2 border-t border-border/40 flex items-center justify-between gap-3">
        <div>
          {user_best_score !== null && user_best_score !== undefined ? (
            <div className="text-xs">
              <span className="text-muted-foreground">Best Score: </span>
              <span className={`font-bold ${user_best_score >= passing_percentage ? 'text-emerald-500' : 'text-amber-500'}`}>
                {user_best_score}%
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-muted-foreground">Not attempted yet</span>
          )}
        </div>

        <Button
          size="sm"
          variant={user_passed ? "outline" : "primary"}
          onClick={() => navigate(`/assessments/${slug}/take`)}
          className="gap-1.5"
        >
          {user_passed ? (
            <>
              <RotateCcw className="w-3.5 h-3.5" />
              Retake
            </>
          ) : user_best_score !== null && user_best_score !== undefined ? (
            <>
              <RotateCcw className="w-3.5 h-3.5" />
              Try Again
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Start Test
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};

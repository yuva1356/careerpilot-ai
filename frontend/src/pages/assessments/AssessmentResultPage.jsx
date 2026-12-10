import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  XCircle, 
  Award, 
  Clock, 
  RotateCcw, 
  ArrowLeft, 
  ShieldCheck, 
  HelpCircle,
  Loader2,
  AlertCircle,
  UserCheck
} from 'lucide-react';
import { assessmentService } from '../../services/assessmentService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const AssessmentResultPage = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadResult();
  }, [attemptId]);

  const loadResult = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await assessmentService.getAttemptResult(attemptId);
      setResult(data);
    } catch (err) {
      console.error('Failed to load result:', err);
      setError('Unable to load assessment result. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatSeconds = (total) => {
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground font-medium">Calculating score & generating explanations...</span>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-2xl border border-destructive/20 bg-destructive/5 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
        <h3 className="text-lg font-bold text-foreground">Scorecard Unavailable</h3>
        <p className="text-sm text-muted-foreground">{error || 'Result could not be found.'}</p>
        <Button onClick={() => navigate('/assessments')} variant="outline" className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Assessments
        </Button>
      </div>
    );
  }

  const {
    assessment_title,
    assessment_slug,
    skill_name,
    percentage,
    passed,
    correct_answers_count,
    total_questions,
    time_taken_seconds,
    skill_verified,
    question_reviews
  } = result;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/assessments')}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Assessment Center
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/assessments/${assessment_slug}/take`)}
            className="gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retake Test
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/profile')}
            className="gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5" />
            View Profile
          </Button>
        </div>
      </div>

      {/* Score Summary Card */}
      <Card className="p-8 text-center relative overflow-hidden">
        <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center border-4 mb-4 ${
          passed 
            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500' 
            : 'border-rose-500 bg-rose-500/10 text-rose-500'
        }`}>
          <span className="text-3xl font-black">{percentage}%</span>
        </div>

        <h1 className="text-2xl font-bold text-foreground mb-1">{assessment_title}</h1>
        <p className="text-sm font-medium text-muted-foreground mb-6">
          Diagnostic Evaluation for <span className="text-foreground font-semibold">{skill_name}</span>
        </p>

        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold mb-6 border">
          {passed ? (
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-4 h-4" />
              Passed • Assessment Completed Successfully
            </div>
          ) : (
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30 px-3 py-1 rounded-full">
              <XCircle className="w-4 h-4" />
              Below Passing Threshold (70%) • Retake Recommended
            </div>
          )}
        </div>

        {/* Skill Verification Alert */}
        {skill_verified && (
          <div className="max-w-md mx-auto p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2 mb-6">
            <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            Skill verified! "{skill_name}" has been marked verified on your profile.
          </div>
        )}

        {/* 3 Metric Tiles */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-6 border-t border-border/40">
          <div className="p-3 rounded-lg bg-muted/40 border border-border/40">
            <span className="text-xs text-muted-foreground block mb-1">Score</span>
            <span className="text-lg font-bold text-foreground">
              {correct_answers_count} / {total_questions}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border/40">
            <span className="text-xs text-muted-foreground block mb-1">Time Taken</span>
            <span className="text-lg font-bold text-foreground">
              {formatSeconds(time_taken_seconds)}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-border/40">
            <span className="text-xs text-muted-foreground block mb-1">Accuracy</span>
            <span className="text-lg font-bold text-foreground">
              {percentage}%
            </span>
          </div>
        </div>
      </Card>

      {/* Question by Question Review */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary" />
          Detailed Question Breakdown & Explanations
        </h3>

        <div className="space-y-4">
          {question_reviews?.map((q, idx) => {
            const isCorrect = q.is_correct;
            return (
              <Card key={q.id || idx} className="p-6 space-y-4 border-l-4" style={{
                borderLeftColor: isCorrect ? '#10b981' : '#f43f5e'
              }}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Question {idx + 1}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    isCorrect 
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                  }`}>
                    {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>

                {/* Question */}
                <p className="text-sm font-semibold text-foreground leading-relaxed">
                  {q.question_text}
                </p>

                {/* Options Review */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                  {q.options?.map((opt, optIdx) => {
                    const isUserChoice = q.user_selected_index === optIdx;
                    const isTargetCorrect = q.correct_option_index === optIdx;
                    const letter = String.fromCharCode(65 + optIdx);

                    let optStyle = 'border-border/60 bg-card text-muted-foreground';
                    if (isTargetCorrect) {
                      optStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium ring-1 ring-emerald-500/30';
                    } else if (isUserChoice && !isCorrect) {
                      optStyle = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 transition-colors ${optStyle}`}
                      >
                        <span className="font-bold">{letter}.</span>
                        <span className="leading-relaxed flex-1">{opt}</span>
                        {isTargetCorrect && (
                          <span className="text-[10px] font-bold uppercase bg-emerald-500 text-white px-1.5 py-0.5 rounded ml-auto flex-shrink-0">
                            Correct
                          </span>
                        )}
                        {isUserChoice && !isTargetCorrect && (
                          <span className="text-[10px] font-bold uppercase bg-rose-500 text-white px-1.5 py-0.5 rounded ml-auto flex-shrink-0">
                            Your Choice
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                {q.explanation && (
                  <div className="p-3 rounded-lg bg-muted/60 border border-border/60 text-xs text-muted-foreground leading-relaxed">
                    <strong className="text-foreground block mb-1">Explanation:</strong>
                    {q.explanation}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

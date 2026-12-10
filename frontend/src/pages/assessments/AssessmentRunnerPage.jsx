import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Clock, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  Flag, 
  CheckCircle2, 
  Send,
  Loader2,
  HelpCircle,
  ArrowLeft
} from 'lucide-react';
import { assessmentService } from '../../services/assessmentService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const AssessmentRunnerPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [testData, setTestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Test state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedIndex }
  const [flagged, setFlagged] = useState({}); // { questionId: boolean }
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const startTimeRef = useRef(Date.now());
  const timerRef = useRef(null);

  useEffect(() => {
    loadTest();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [slug]);

  const loadTest = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await assessmentService.getAssessmentTest(slug);
      setTestData(data);
      const totalSeconds = (data.duration_minutes || 15) * 60;
      setTimeLeftSeconds(totalSeconds);
      startTimeRef.current = Date.now();
    } catch (err) {
      console.error('Failed to load assessment test:', err);
      setError(err.response?.data?.detail || 'Unable to load test. Please verify authentication.');
    } finally {
      setLoading(false);
    }
  };

  // Timer effect
  useEffect(() => {
    if (!testData || timeLeftSeconds <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [testData]);

  const handleAutoSubmit = () => {
    alert('Time has expired! Your answers are being submitted automatically.');
    performSubmit();
  };

  const handleSelectOption = (questionId, optionIdx) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx
    }));
  };

  const handleToggleFlag = (questionId) => {
    setFlagged((prev) => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  const performSubmit = async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const timeTaken = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const res = await assessmentService.submitAssessment(slug, {
        answers,
        time_taken_seconds: timeTaken
      });
      navigate(`/assessments/attempts/${res.attempt_id}`);
    } catch (err) {
      console.error('Failed to submit assessment:', err);
      alert('Failed to submit assessment. Please try again.');
      setSubmitting(false);
    }
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground font-medium">Preparing test environment...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-2xl border border-destructive/20 bg-destructive/5 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
        <h3 className="text-lg font-bold text-foreground">Unable to Start Assessment</h3>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button onClick={() => navigate('/assessments')} variant="outline" className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Assessments
        </Button>
      </div>
    );
  }

  const questions = testData?.questions || [];
  const currentQ = questions[currentIndex];
  const isUrgent = timeLeftSeconds < 180; // less than 3 minutes
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Top Test Banner with Timer & Action Bar */}
      <div className="sticky top-16 z-20 bg-background/95 backdrop-blur border border-border rounded-xl px-5 py-3.5 shadow-sm flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-foreground line-clamp-1">{testData.title}</h2>
          <span className="text-xs text-muted-foreground">
            Question {currentIndex + 1} of {questions.length} • {answeredCount} answered
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Countdown Clock */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono font-bold text-sm border transition-colors ${
            isUrgent 
              ? 'bg-rose-500/10 text-rose-500 border-rose-500/30 animate-pulse' 
              : 'bg-muted/80 text-foreground border-border'
          }`}>
            <Clock className="w-4 h-4" />
            <span>{formatTimer(timeLeftSeconds)}</span>
          </div>

          <Button 
            variant="primary" 
            size="sm" 
            className="gap-1.5"
            onClick={() => setShowConfirmModal(true)}
            disabled={submitting}
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Submit Test
          </Button>
        </div>
      </div>

      {/* Main Runner Layout: Left is Question Area, Right is Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Current Question Box */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-primary/10 text-primary border border-primary/20">
                Question {currentIndex + 1}
              </span>
              <button
                type="button"
                onClick={() => handleToggleFlag(currentQ.id)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                  flagged[currentQ.id]
                    ? 'bg-amber-500/10 text-amber-600 border-amber-500/30'
                    : 'bg-muted/40 text-muted-foreground border-border/40 hover:text-foreground'
                }`}
              >
                <Flag className={`w-3.5 h-3.5 ${flagged[currentQ.id] ? 'fill-amber-500 text-amber-500' : ''}`} />
                {flagged[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}
              </button>
            </div>

            {/* Question Text */}
            <p className="text-base font-semibold text-foreground leading-relaxed mb-6">
              {currentQ.question_text}
            </p>

            {/* Options List */}
            <div className="space-y-3">
              {currentQ.options.map((option, optIdx) => {
                const isSelected = answers[currentQ.id] === optIdx;
                const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQ.id, optIdx)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                      isSelected
                        ? 'bg-primary/10 border-primary shadow-sm text-foreground ring-1 ring-primary/30'
                        : 'bg-card hover:bg-muted/40 border-border/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {letter}
                    </span>
                    <span className="text-sm font-medium pt-0.5 leading-normal">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <div className="flex items-center gap-2">
              {answers[currentQ.id] !== undefined && (
                <button
                  type="button"
                  onClick={() => {
                    const copy = { ...answers };
                    delete copy[currentQ.id];
                    setAnswers(copy);
                  }}
                  className="text-xs text-muted-foreground hover:text-destructive underline font-medium px-2 py-1"
                >
                  Clear Selection
                </button>
              )}

              {currentIndex < questions.length - 1 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="gap-1"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setShowConfirmModal(true)}
                  className="gap-1"
                >
                  Review & Submit
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Question Palette / Overview */}
        <div className="space-y-4">
          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Question Palette
            </h4>

            <div className="grid grid-cols-5 gap-2 mb-4">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isFlagged = flagged[q.id];
                const isCurrent = idx === currentIndex;

                let btnClass = 'bg-muted/50 text-muted-foreground border-border/40';
                if (isAnswered) {
                  btnClass = 'bg-emerald-500 text-white border-emerald-600 font-bold';
                }
                if (isFlagged) {
                  btnClass = 'bg-amber-500 text-white border-amber-600 font-bold';
                }
                if (isCurrent) {
                  btnClass += ' ring-2 ring-primary ring-offset-2';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg border text-xs flex items-center justify-center transition-all ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="space-y-1.5 pt-3 border-t border-border/40 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-500" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-500" />
                <span>Marked for Review ({Object.values(flagged).filter(Boolean).length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-muted/60 border border-border" />
                <span>Unattempted ({questions.length - answeredCount})</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-6 space-y-4 animate-scale-in">
            <h3 className="text-lg font-bold text-foreground">Confirm Submission</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              You have answered <strong className="text-foreground">{answeredCount}</strong> of{' '}
              <strong className="text-foreground">{questions.length}</strong> questions.
              {answeredCount < questions.length && (
                <span className="block mt-1 text-amber-500 font-medium">
                  Warning: Unanswered questions will receive 0 marks.
                </span>
              )}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
              >
                Back to Test
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={performSubmit}
                disabled={submitting}
                className="gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Now
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  RotateCcw, 
  ShieldCheck, 
  Target, 
  Building2, 
  Flame, 
  Award, 
  HelpCircle, 
  Copy, 
  Check, 
  Loader2, 
  AlertTriangle,
  User
} from 'lucide-react';
import { coachService } from '../../services/coachService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { MarkdownMessage } from '../../components/coach/MarkdownMessage';

export const CareerCoachPage = () => {
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [pendingMessage, setPendingMessage] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [failedPrompt, setFailedPrompt] = useState('');
  const [contextMode, setContextMode] = useState('general');
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadConversation();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages, sending]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversation = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const data = await coachService.getConversation();
      setConversation(data);
    } catch (err) {
      console.error('Failed to load coach conversation:', err);
      setErrorMsg(err.response?.data?.detail || 'Unable to connect to AI Career Coach. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (textToSend = inputMessage) => {
    const text = (textToSend || '').trim();
    if (!text || sending) return;

    setErrorMsg('');
    setFailedPrompt('');
    setInputMessage('');
    setPendingMessage({
      id: `pending-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    });

    try {
      setSending(true);
      const updated = await coachService.sendMessage(text, contextMode);
      setConversation(updated);
      setPendingMessage(null);
    } catch (err) {
      console.error('Failed to send message:', err);
      setPendingMessage(null);
      setFailedPrompt(text);
      setInputMessage(text);
      setErrorMsg(err.response?.data?.detail || 'Failed to get a response from the coach. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to reset your coaching conversation?')) return;
    try {
      setLoading(true);
      setErrorMsg('');
      const updated = await coachService.clearConversation();
      setConversation(updated);
    } catch (err) {
      console.error('Failed to clear conversation:', err);
      setErrorMsg('Failed to reset conversation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const starterChips = [
    { label: '🎯 Mock Interview', prompt: 'Can you conduct a technical mock interview for my target company?' },
    { label: '📈 Boost Readiness', prompt: 'How do I raise my placement readiness score to 85%+?' },
    { label: '🛠️ Study Plan', prompt: 'Recommend a targeted 3-week study roadmap for my missing skills.' },
    { label: '📄 Resume Tips', prompt: 'How do I rewrite my project bullet points using Google XYZ formula?' },
  ];

  if (loading && !conversation) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-teal-600 dark:text-teal-400 animate-spin" />
        <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Connecting to AI Career Coach...</span>
      </div>
    );
  }

  const context = conversation?.candidate_context;
  const messages = conversation?.messages || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-in pb-16">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-dark-border pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 text-xs font-semibold mb-1 border border-teal-200 dark:border-teal-800">
            <Sparkles className="w-3.5 h-3.5" />
            Context-Aware Placement Mentorship
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            AI Career Coach
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Personalized guidance calibrated to your target roles, companies, and skill gaps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Context Mode Selector */}
          <select
            value={contextMode}
            onChange={(e) => setContextMode(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-dark-border bg-white dark:bg-dark-card text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="general">Mode: General Advisory</option>
            <option value="mock_interview">Mode: Mock Interview</option>
            <option value="skill_gap">Mode: Skill Gap Remediation</option>
            <option value="resume_review">Mode: Resume Review</option>
          </select>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="text-xs text-slate-500 dark:text-slate-400 hover:text-rose-500 gap-1.5"
            title="Clear Chat History"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Chat
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Context Sidebar, Right Chat Conversation */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left: Candidate Context Card */}
        {context && (
          <div className="space-y-4 lg:col-span-1">
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-dark-border pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Your Candidate Profile
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Synced" />
              </div>

              {/* Readiness Index */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex flex-col items-center justify-center text-teal-600 dark:text-teal-400">
                  <span className="text-base font-black leading-none">{context.readiness_score}%</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">{context.readiness_tier}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Placement Index</span>
                </div>
              </div>

              {/* Target Companies */}
              <div className="pt-2 border-t border-slate-200 dark:border-dark-border">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                  Target Companies
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {context.target_companies?.map((comp, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-dark-surface font-medium text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-dark-border"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Verified Skills */}
              <div className="pt-2 border-t border-slate-200 dark:border-dark-border">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                  Verified Skills ({context.verified_skills?.length || 0})
                </span>
                {context.verified_skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {context.verified_skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1 font-medium"
                      >
                        <ShieldCheck className="w-3 h-3" />
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    Take assessments to verify skills on profile.
                  </p>
                )}
              </div>

              {/* Missing Skills */}
              {context.missing_critical_skills?.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-dark-border">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                    Top Skill Gaps
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {context.missing_critical_skills.map((gap, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-medium"
                      >
                        {gap}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Streak */}
              <div className="pt-2 border-t border-slate-200 dark:border-dark-border flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500" /> Daily Streak
                </span>
                <strong className="text-slate-900 dark:text-white font-bold">{context.streak_count} Days</strong>
              </div>
            </Card>
          </div>
        )}

        {/* Right: Messages & Input Container */}
        <div className="lg:col-span-3 space-y-4">
          <Card className="flex flex-col h-[650px] overflow-hidden">
            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50 dark:bg-dark-bg/40">
              {[...messages, ...(pendingMessage ? [pendingMessage] : [])].map((msg) => {
                const isCoach = msg.sender === 'coach';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${isCoach ? 'justify-start' : 'justify-end'}`}
                  >
                    {isCoach && (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-400 flex items-center justify-center text-white flex-shrink-0 shadow-sm mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed relative group ${
                        isCoach
                          ? 'bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200 shadow-sm'
                          : 'bg-teal-600 text-white font-medium shadow-sm'
                      }`}
                    >
                      {/* Safe Markdown for coach replies, plain text for user messages */}
                      {isCoach ? (
                        <MarkdownMessage content={msg.content} />
                      ) : (
                        <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                      )}

                      {/* Message Footer */}
                      <div className="flex items-center justify-between gap-3 mt-2 pt-2 border-t border-slate-100 dark:border-dark-border/60 text-[10px] opacity-75">
                        <div className="flex items-center gap-2">
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isCoach && msg.response_source && (
                            <span
                              className={`px-1.5 py-0.5 rounded font-semibold border ${
                                msg.response_source === 'gemini'
                                  ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20'
                                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
                              }`}
                            >
                              {msg.response_source === 'gemini' ? 'Gemini AI' : 'Built-in Coach (Fallback)'}
                            </span>
                          )}
                        </div>

                        {isCoach && (
                          <button
                            onClick={() => copyMessage(msg.content, msg.id)}
                            className="p-1 hover:text-teal-600 dark:hover:text-teal-400 rounded transition-colors"
                            title="Copy advice"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {!isCoach && (
                      <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-dark-surface border border-slate-300 dark:border-dark-border flex items-center justify-center text-slate-800 dark:text-slate-200 flex-shrink-0 mt-0.5 font-bold text-xs">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                  {(failedPrompt || !conversation) && (
                    <button
                      type="button"
                      onClick={() => (failedPrompt ? handleSendMessage(failedPrompt) : loadConversation())}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 font-semibold shrink-0 transition-colors"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}

              {sending && (
                <div className="flex items-start gap-3 justify-start">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-400 flex items-center justify-center text-white flex-shrink-0 shadow-sm animate-pulse">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl px-4 py-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 shadow-sm">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600 dark:text-teal-400" />
                    <span>Analyzing profile context and drafting advice...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Starter Chips */}
            <div className="px-4 py-2.5 bg-slate-100/70 dark:bg-dark-surface/60 border-t border-slate-200 dark:border-dark-border flex items-center gap-2 overflow-x-auto scrollbar-none">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">Suggested:</span>
              {starterChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip.prompt)}
                  disabled={sending}
                  className="px-3 py-1 rounded-full text-xs bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 text-slate-700 dark:text-slate-300 whitespace-nowrap transition-colors shadow-2xs"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Bottom Input Box - High Contrast, 100% visible in Dark & Light Modes */}
            <div className="p-4 border-t border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-3"
              >
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask your coach (e.g. 'Can we do a mock interview?' or 'How do I pass Google?')..."
                  className="flex-1 px-4 py-3 text-sm rounded-xl border border-slate-300 dark:border-dark-border bg-slate-50 dark:bg-dark-surface text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors shadow-inner"
                  disabled={sending}
                  autoComplete="off"
                />
                <Button
                  type="submit"
                  size="md"
                  variant="primary"
                  disabled={!inputMessage.trim() || sending}
                  className="gap-1.5 shrink-0 px-5"
                >
                  <Send className="w-4 h-4" />
                  Send
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

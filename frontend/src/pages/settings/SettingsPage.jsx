import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  ShieldCheck, 
  Bell, 
  Moon, 
  Sun, 
  KeyRound, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Trash2, 
  User, 
  Mail, 
  Sparkles,
  Laptop
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { profileService } from '../../services/profileService';
import { readinessService } from '../../services/readinessService';

export const SettingsPage = () => {
  const { user, changePassword, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('security'); // 'security', 'notifications', 'appearance', 'data'

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Notification preferences state (persisted in localStorage)
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('cp_notif_prefs');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      daily_reminders: true,
      assessment_alerts: true,
      roadmap_milestones: true,
      coach_suggestions: false,
      newsletter: true,
    };
  });
  const [notifSaved, setNotifSaved] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(''), 5000);
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Failed to update password. Please check your current password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleNotificationToggle = (key) => {
    setNotifications((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('cp_notif_prefs', JSON.stringify(next));
      } catch {}
      return next;
    });
    setNotifSaved(true);
    setTimeout(() => setNotifSaved(false), 3000);
  };

  const handleExportData = async () => {
    const [profileRes, readinessRes] = await Promise.allSettled([
      profileService.getProfile(),
      readinessService.getMyReadiness(),
    ]);

    const dataToExport = {
      user: {
        id: user?.id,
        name: user?.full_name,
        email: user?.email,
        role: user?.role,
      },
      profile: profileRes.status === 'fulfilled' ? profileRes.value : null,
      readiness: readinessRes.status === 'fulfilled' ? readinessRes.value : null,
      notificationPreferences: notifications,
      exportedAt: new Date().toISOString(),
      platform: "CareerPilot AI"
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `careerpilot_data_${user?.full_name?.toLowerCase().replace(/\s+/g, '_') || 'user'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 border border-teal-200/60 dark:border-teal-900/50">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Account Settings</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage your credentials, notification preferences, themes, and personal data.
            </p>
          </div>
        </div>
      </div>

      {/* Main Settings Container */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
              activeTab === 'security'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-card'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Security & Login
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
              activeTab === 'notifications'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-card'
            }`}
          >
            <Bell className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Notifications
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
              activeTab === 'appearance'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-card'
            }`}
          >
            <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Appearance
          </button>

          <button
            onClick={() => setActiveTab('data')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
              activeTab === 'data'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-card'
            }`}
          >
            <Download className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Data & Privacy
          </button>
        </div>

        {/* Tab Content Panel */}
        <div className="md:col-span-3 space-y-6">
          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* Account Info summary */}
              <Card className="p-6">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Account Summary</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-dark-bg/60 border border-slate-100 dark:border-dark-border">
                    <User className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500">Full Name</p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.full_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-dark-bg/60 border border-slate-100 dark:border-dark-border">
                    <Mail className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500">Email Address</p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.email}</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Change Password */}
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <KeyRound className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Change Password</h2>
                </div>

                {passwordSuccess && (
                  <div className="mb-4 flex items-center gap-2 p-3 text-sm text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                {passwordError && (
                  <div className="mb-4 flex items-center gap-2 p-3 text-sm text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <Input
                    label="Current Password"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                  />
                  <Input
                    label="New Password"
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 chars, 1 letter, 1 number"
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                  />

                  <div className="pt-2 flex justify-end">
                    <Button type="submit" variant="primary" isLoading={passwordLoading} leftIcon={<Save className="w-4 h-4" />}>
                      Update Password
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <Card className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Notification Preferences</h2>
                  <p className="text-xs text-slate-500">Configure how and when CareerPilot AI delivers updates.</p>
                </div>
                {notifSaved && (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                  </span>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-dark-border">
                {[
                  { id: 'daily_reminders', label: 'Daily Streak Reminders', desc: 'Get daily reminders to maintain your placement preparation streak.' },
                  { id: 'assessment_alerts', label: 'Assessment Readiness Alerts', desc: 'Notifications when new technical or aptitude assessments are ready.' },
                  { id: 'roadmap_milestones', label: 'Roadmap Milestone Celebrations', desc: 'Alerts when you complete modules or unlock new badges.' },
                  { id: 'coach_suggestions', label: 'AI Coach Weekly Action Plan', desc: 'Personalized recommendations generated by the AI Career Mentor.' },
                ].map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{item.label}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications[item.id]}
                        onChange={() => handleNotificationToggle(item.id)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <Card className="p-6 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Interface Appearance</h2>
                <p className="text-xs text-slate-500">Customize the look and feel of the platform.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => theme !== 'light' && toggleTheme()}
                  className={`p-4 rounded-xl border text-left flex flex-col gap-3 transition-all ${
                    theme === 'light'
                      ? 'border-teal-500 bg-teal-50/40 text-teal-900 ring-2 ring-teal-500/20'
                      : 'border-slate-200 dark:border-dark-border hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Sun className="w-5 h-5 text-amber-500" />
                    {theme === 'light' && <span className="text-xs font-bold text-teal-600">Active</span>}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Light Mode</p>
                    <p className="text-xs text-slate-500">Crisp, clean high-contrast daytime interface.</p>
                  </div>
                </button>

                <button
                  onClick={() => theme !== 'dark' && toggleTheme()}
                  className={`p-4 rounded-xl border text-left flex flex-col gap-3 transition-all ${
                    theme === 'dark'
                      ? 'border-teal-500 bg-teal-950/40 text-teal-300 ring-2 ring-teal-500/20'
                      : 'border-slate-200 dark:border-dark-border hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Moon className="w-5 h-5 text-teal-400" />
                    {theme === 'dark' && <span className="text-xs font-bold text-teal-400">Active</span>}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Dark Mode</p>
                    <p className="text-xs text-slate-400">Modern sleek dark palette easy on late-night coding eyes.</p>
                  </div>
                </button>
              </div>
            </Card>
          )}

          {/* Data & Privacy Tab */}
          {activeTab === 'data' && (
            <div className="space-y-6">
              <Card className="p-6 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Export Your Data</h2>
                  <p className="text-xs text-slate-500">
                    Download a copy of your personal data, goals, skills, and progress metrics in JSON format.
                  </p>
                </div>
                <Button variant="outline" onClick={handleExportData} leftIcon={<Download className="w-4 h-4" />}>
                  Download Data (JSON)
                </Button>
              </Card>

              <Card className="p-6 border-rose-200 dark:border-rose-900/40 space-y-4 bg-rose-50/20 dark:bg-rose-950/10">
                <div>
                  <h2 className="text-base font-semibold text-rose-600 dark:text-rose-400">Sign Out Session</h2>
                  <p className="text-xs text-slate-500">
                    Securely end your current session across this browser.
                  </p>
                </div>
                <Button variant="outline" className="text-rose-600 border-rose-300 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/30" onClick={logout} leftIcon={<Trash2 className="w-4 h-4" />}>
                  Sign Out Now
                </Button>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { LandingPage } from '../pages/LandingPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { VerifyOtpPage } from '../pages/auth/VerifyOtpPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { ProfilePage } from '../pages/profile/ProfilePage';
import { CompanyExplorerPage } from '../pages/companies/CompanyExplorerPage';
import { CompanyDetailPage } from '../pages/companies/CompanyDetailPage';
import { SkillGapPage } from '../pages/skillgap/SkillGapPage';
import { RoadmapPage } from '../pages/roadmaps/RoadmapPage';
import { ProgressTrackerPage } from '../pages/progress/ProgressTrackerPage';
import { AssessmentListPage } from '../pages/assessments/AssessmentListPage';
import { AssessmentRunnerPage } from '../pages/assessments/AssessmentRunnerPage';
import { AssessmentResultPage } from '../pages/assessments/AssessmentResultPage';
import { PlacementReadinessPage } from '../pages/readiness/PlacementReadinessPage';
import { ResumeAnalyzerPage } from '../pages/resumes/ResumeAnalyzerPage';
import { CareerCoachPage } from '../pages/coach/CareerCoachPage';
import { AchievementsPage } from '../pages/achievements/AchievementsPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { ProtectedRoute } from '../components/common/ProtectedRoute';





export const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Public / Semi-Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        
        {/* Company Explorer & Detail */}
        <Route path="/companies" element={<CompanyExplorerPage />} />
        <Route path="/companies/:slug" element={<CompanyDetailPage />} />

        {/* Protected Candidate Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/skill-gap"
          element={
            <ProtectedRoute>
              <SkillGapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/roadmaps"
          element={
            <ProtectedRoute>
              <RoadmapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <ProgressTrackerPage />
            </ProtectedRoute>
          }
        />

        {/* Assessment Center Routes */}
        <Route
          path="/assessments"
          element={
            <ProtectedRoute>
              <AssessmentListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessments/:slug/take"
          element={
            <ProtectedRoute>
              <AssessmentRunnerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessments/attempts/:attemptId"
          element={
            <ProtectedRoute>
              <AssessmentResultPage />
            </ProtectedRoute>
          }
        />

        {/* Placement Readiness Engine */}
        <Route
          path="/readiness"
          element={
            <ProtectedRoute>
              <PlacementReadinessPage />
            </ProtectedRoute>
          }
        />


        {/* AI Resume Analyzer */}
        <Route
          path="/resumes"
          element={
            <ProtectedRoute>
              <ResumeAnalyzerPage />
            </ProtectedRoute>
          }
        />

        {/* AI Career Coach */}
        <Route
          path="/coach"
          element={
            <ProtectedRoute>
              <CareerCoachPage />
            </ProtectedRoute>
          }
        />

        {/* Notifications & Achievements */}
        <Route
          path="/achievements"
          element={
            <ProtectedRoute>
              <AchievementsPage />
            </ProtectedRoute>
          }
        />

        {/* Settings Module */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Institutional Admin Command Center */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />





        {/* 404 Catch-All */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NeedsProvider } from './contexts/NeedsContext';
import { ToastProvider } from './contexts/ToastContext';

import AppShell from './components/layout/AppShell';
import LandingPage from './pages/LandingPage';
import OnboardingPage from './pages/OnboardingPage';
import VolunteerDashboard from './pages/VolunteerDashboard';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import MapPage from './pages/MapPage';
import NeedDetailPage from './pages/NeedDetailPage';
import PostNeedPage from './pages/PostNeedPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import NotFoundPage from './pages/NotFoundPage';

// Protected route wrapper — allows demo access
function ProtectedRoute({ children, requiredRole }) {
  const { currentUser, userProfile, loading, isNewUser } = useAuth();

  // In demo mode (no auth), allow access
  if (!loading && !currentUser && !userProfile) {
    // Check if user has gone through onboarding in demo mode
    const demoProfile = localStorage.getItem('demoProfile');
    if (!demoProfile) {
      return children; // Allow access in demo mode
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (currentUser && isNewUser) {
    return <Navigate to="/onboarding" replace />;
  }

  if (requiredRole && userProfile?.role && userProfile.role !== requiredRole) {
    return <Navigate to={userProfile.role === 'coordinator' ? '/coordinator' : '/volunteer'} replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />

      {/* Protected routes with AppShell layout */}
      <Route element={
        <ProtectedRoute>
          <AppShell />
        </ProtectedRoute>
      }>
        <Route path="/volunteer" element={
          <ProtectedRoute requiredRole="volunteer">
            <VolunteerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/coordinator" element={
          <ProtectedRoute requiredRole="coordinator">
            <CoordinatorDashboard />
          </ProtectedRoute>
        } />
        <Route path="/map" element={
          <ProtectedRoute>
            <MapPage />
          </ProtectedRoute>
        } />
        <Route path="/needs/new" element={
          <ProtectedRoute requiredRole="coordinator">
            <PostNeedPage />
          </ProtectedRoute>
        } />
        <Route path="/needs/:id" element={
          <ProtectedRoute>
            <NeedDetailPage />
          </ProtectedRoute>
        } />
        <Route path="/needs/:id/edit" element={
          <ProtectedRoute requiredRole="coordinator">
            <PostNeedPage />
          </ProtectedRoute>
        } />
        <Route path="/profile/:uid" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        } />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NeedsProvider>
            <AppRoutes />
          </NeedsProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

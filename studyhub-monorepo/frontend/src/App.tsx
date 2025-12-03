import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { UserRole } from './types';

// Layouts
import MainLayout from './components/layouts/MainLayout';
import AuthLayout from './components/layouts/AuthLayout';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import LibraryPage from './pages/student/LibraryPage';
import ResourceViewPage from './pages/student/ResourceViewPage';
import ForumPage from './pages/student/ForumPage';
import QuestionDetailPage from './pages/student/QuestionDetailPage';
import TutorsPage from './pages/student/TutorsPage';
import MyBookingsPage from './pages/student/MyBookingsPage';
import AiToolsPage from './pages/student/AiToolsPage';
import UploadPage from './pages/contributor/UploadPage';
import MyResourcesPage from './pages/contributor/MyResourcesPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ModDashboard from './pages/mod/ModDashboard';

// Protected Route wrapper
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  roles?: UserRole[];
  requirePremium?: boolean;
}> = ({ children, roles, requirePremium }) => {
  const { isAuthenticated, isLoading, user, isPremium } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  if (requirePremium && !isPremium) {
    return <Navigate to="/library" replace />;
  }

  return <>{children}</>;
};

function App() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        
        {/* Student routes */}
        <Route
          path="/library"
          element={
            <ProtectedRoute>
              <LibraryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/library/:id"
          element={
            <ProtectedRoute>
              <ResourceViewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/forum"
          element={
            <ProtectedRoute>
              <ForumPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/forum/:id"
          element={
            <ProtectedRoute>
              <QuestionDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tutors"
          element={
            <ProtectedRoute>
              <TutorsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-tools"
          element={
            <ProtectedRoute requirePremium>
              <AiToolsPage />
            </ProtectedRoute>
          }
        />

        {/* Contributor routes */}
        <Route
          path="/upload"
          element={
            <ProtectedRoute roles={[UserRole.Contributor, UserRole.Admin]}>
              <UploadPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-resources"
          element={
            <ProtectedRoute roles={[UserRole.Contributor, UserRole.Admin]}>
              <MyResourcesPage />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute roles={[UserRole.Admin]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Moderator routes */}
        <Route
          path="/mod"
          element={
            <ProtectedRoute roles={[UserRole.Moderator, UserRole.Admin]}>
              <ModDashboard />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;


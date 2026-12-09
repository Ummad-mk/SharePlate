import { Routes, Route, Navigate } from 'react-router-dom';
import ToastContainer from '@/shared/components/ToastContainer';
import ProtectedRoute from '@/shared/components/ProtectedRoute';
import HomePage from './pages/HomePage';
import HowItWorksPage from './pages/HowItWorksPage';
import ImpactPage from './pages/ImpactPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import DonorDashboardPage from './pages/donor/DonorDashboardPage';
import DonorPostFoodPage from './pages/donor/DonorPostFoodPage';
import DonorTrackPage from './pages/donor/DonorTrackPage';
import DonorProfilePage from './pages/donor/DonorProfilePage';
import ReceiverFeedPage from './pages/receiver/ReceiverFeedPage';
import ReceiverMapPage from './pages/receiver/ReceiverMapPage';
import ReceiverClaimsPage from './pages/receiver/ReceiverClaimsPage';
import ReceiverProfilePage from './pages/receiver/ReceiverProfilePage';
import VolunteerTasksPage from './pages/volunteer/VolunteerTasksPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

export default function App() {
  return (
    <>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/impact" element={<ImpactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/donor/dashboard"
          element={
            <ProtectedRoute role="donor">
              <DonorDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/post-food"
          element={
            <ProtectedRoute role="donor">
              <DonorPostFoodPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/track"
          element={
            <ProtectedRoute role="donor">
              <DonorTrackPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/profile"
          element={
            <ProtectedRoute role="donor">
              <DonorProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/receiver/feed"
          element={
            <ProtectedRoute role="receiver">
              <ReceiverFeedPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/receiver/map"
          element={
            <ProtectedRoute role="receiver">
              <ReceiverMapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/receiver/claims"
          element={
            <ProtectedRoute role="receiver">
              <ReceiverClaimsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/receiver/profile"
          element={
            <ProtectedRoute role="receiver">
              <ReceiverProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/volunteer/tasks"
          element={
            <ProtectedRoute role="volunteer">
              <VolunteerTasksPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

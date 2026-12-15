import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute, ToastContainer } from '@/shared/components';
import { KhatamLoader } from '@/shared/components/heritage';

const HomePage = lazy(() => import('@/features/public/HomePage.jsx'));
const HowItWorksPage = lazy(() => import('@/features/public/HowItWorksPage.jsx'));
const ImpactPage = lazy(() => import('@/features/public/ImpactPage.jsx'));
const AboutPage = lazy(() => import('@/features/public/AboutPage.jsx'));
const LoginPage = lazy(() => import('@/features/auth/LoginPage.jsx'));
const SignupPage = lazy(() => import('@/features/auth/SignupPage.jsx'));

const DonorDashboardPage = lazy(() => import('@/features/donor/DonorDashboardPage.jsx'));
const DonorPostFoodPage = lazy(() => import('@/features/donor/DonorPostFoodPage.jsx'));
const DonorTrackPage = lazy(() => import('@/features/donor/DonorTrackPage.jsx'));
const DonorProfilePage = lazy(() => import('@/features/donor/DonorProfilePage.jsx'));

const ReceiverFeedPage = lazy(() => import('@/features/receiver/ReceiverFeedPage.jsx'));
const ReceiverMapPage = lazy(() => import('@/features/receiver/ReceiverMapPage.jsx'));
const ReceiverClaimsPage = lazy(() => import('@/features/receiver/ReceiverClaimsPage.jsx'));
const ReceiverProfilePage = lazy(() => import('@/features/receiver/ReceiverProfilePage.jsx'));

const VolunteerTasksPage = lazy(() => import('@/features/volunteer/VolunteerTasksPage.jsx'));
const AdminDashboardPage = lazy(() => import('@/features/admin/AdminDashboardPage.jsx'));
const DonationDetailPage = lazy(() => import('@/features/donations/DonationDetailPage.jsx'));
const MessagesPage = lazy(() => import('@/features/messages/MessagesPage.jsx'));
const NotificationsPage = lazy(() => import('@/features/notifications/NotificationsPage.jsx'));
const LeaderboardPage = lazy(() => import('@/features/extensions/LeaderboardPage.jsx'));
const FoodFlowMapPage = lazy(() => import('@/features/extensions/FoodFlowMapPage.jsx'));
const HeatmapPage = lazy(() => import('@/features/extensions/HeatmapPage.jsx'));

function PageFallback() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  return (
    <KhatamLoader
      fullScreen
      home={isHome}
      urduLabel={isHome ? 'شیئر پلیٹ' : undefined}
    />
  );
}

export default function App() {
  return (
    <>
      <ToastContainer />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/flow-map" element={<FoodFlowMapPage />} />
          <Route path="/heatmap" element={<HeatmapPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/donations/:id" element={<DonationDetailPage />} />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <MessagesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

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
      </Suspense>
    </>
  );
}

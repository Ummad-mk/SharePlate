import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { NetworkStatusBanner, ProtectedRoute, ToastContainer } from '@/shared/components';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary.jsx';
import { KhatamLoader } from '@/shared/components/heritage';
import { PageSkeleton } from '@/shared/components/ui';
import ServerErrorPage from '@/features/errors/ServerErrorPage.jsx';
import HomePage from '@/features/public/HomePage.jsx';

/**
 * Wraps React.lazy so that stale chunk errors after a fresh deploy
 * trigger a single automatic reload instead of flashing the 500 error page.
 */
function lazyWithRetry(importer) {
  return lazy(() =>
    importer()
      .then((mod) => {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('sp_chunk_reload_once');
        }
        return mod;
      })
      .catch((err) => {
      const msg = String(err?.message || '');
      const isChunkError =
        msg.includes('Failed to fetch dynamically imported module') ||
        msg.includes('Importing a module script failed') ||
        msg.includes('Loading chunk') ||
        err?.name === 'ChunkLoadError';

      const reloadKey = 'sp_chunk_reload_once';
      if (isChunkError && typeof sessionStorage !== 'undefined') {
        const lastAttempt = Number(sessionStorage.getItem(reloadKey) || '0');
        if (!lastAttempt || Date.now() - lastAttempt > 10000) {
          sessionStorage.setItem(reloadKey, String(Date.now()));
          window.location.reload();
          return new Promise(() => {});
        }
      }
      throw err;
    })
  );
}

const HowItWorksPage = lazyWithRetry(() => import('@/features/public/HowItWorksPage.jsx'));
const PublicFeedPage = lazyWithRetry(() => import('@/features/public/PublicFeedPage.jsx'));
const ImpactPage = lazyWithRetry(() => import('@/features/public/ImpactPage.jsx'));
const AboutPage = lazyWithRetry(() => import('@/features/public/AboutPage.jsx'));
const TermsPage = lazyWithRetry(() => import('@/features/legal/TermsPage.jsx'));
const PrivacyPage = lazyWithRetry(() => import('@/features/legal/PrivacyPage.jsx'));
const NotFoundPage = lazyWithRetry(() => import('@/features/errors/NotFoundPage.jsx'));

const LoginPage = lazyWithRetry(() => import('@/features/auth/LoginPage.jsx'));
const SignupPage = lazyWithRetry(() => import('@/features/auth/SignupPage.jsx'));
const VerifyEmailPage = lazyWithRetry(() => import('@/features/auth/VerifyEmailPage.jsx'));
const ForgotPasswordPage = lazyWithRetry(() => import('@/features/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazyWithRetry(() => import('@/features/auth/ResetPasswordPage.jsx'));

const DonorDashboardPage = lazyWithRetry(() => import('@/features/donor/DonorDashboardPage.jsx'));
const DonorPostFoodPage = lazyWithRetry(() => import('@/features/donor/DonorPostFoodPage.jsx'));
const DonorTrackPage = lazyWithRetry(() => import('@/features/donor/DonorTrackPage.jsx'));
const DonorProfilePage = lazyWithRetry(() => import('@/features/donor/DonorProfilePage.jsx'));

const ReceiverFeedPage = lazyWithRetry(() => import('@/features/receiver/ReceiverFeedPage.jsx'));
const ReceiverMapPage = lazyWithRetry(() => import('@/features/receiver/ReceiverMapPage.jsx'));
const ReceiverClaimsPage = lazyWithRetry(() => import('@/features/receiver/ReceiverClaimsPage.jsx'));
const ReceiverProfilePage = lazyWithRetry(() => import('@/features/receiver/ReceiverProfilePage.jsx'));

const VolunteerTasksPage = lazyWithRetry(() => import('@/features/volunteer/VolunteerTasksPage.jsx'));
const AdminDashboardPage = lazyWithRetry(() => import('@/features/admin/AdminDashboardPage.jsx'));
const DonationDetailPage = lazyWithRetry(() => import('@/features/donations/DonationDetailPage.jsx'));
const MessagesPage = lazyWithRetry(() => import('@/features/messages/MessagesPage.jsx'));
const NotificationsPage = lazyWithRetry(() => import('@/features/notifications/NotificationsPage.jsx'));
const LeaderboardPage = lazyWithRetry(() => import('@/features/extensions/LeaderboardPage.jsx'));
const FoodFlowMapPage = lazyWithRetry(() => import('@/features/extensions/FoodFlowMapPage.jsx'));
const HeatmapPage = lazyWithRetry(() => import('@/features/extensions/HeatmapPage.jsx'));

function PageFallback() {
  const { pathname } = useLocation();
  if (pathname === '/') {
    return <KhatamLoader fullScreen home />;
  }
  return <PageSkeleton />;
}

const ROUTE_TITLES = {
  '/feed': 'Live Surplus Feed | SharePlate Lahore',
  '/donor/dashboard': 'Donor Dashboard | SharePlate Lahore',
  '/donor/post-food': 'Post Surplus Food | SharePlate Lahore',
  '/donor/track': 'Track Donation | SharePlate Lahore',
  '/donor/profile': 'Donor Profile | SharePlate Lahore',
  '/receiver/feed': 'Live Surplus Feed | SharePlate Lahore',
  '/receiver/map': 'Surplus Food Map | SharePlate Lahore',
  '/receiver/claims': 'My Claims | SharePlate Lahore',
  '/receiver/profile': 'Profile | SharePlate Lahore',
  '/volunteer/tasks': 'Volunteer Tasks | SharePlate Lahore',
  '/admin/dashboard': 'Admin Dashboard | SharePlate Lahore',
  '/messages': 'Messages | SharePlate Lahore',
  '/notifications': 'Notifications | SharePlate Lahore',
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (ROUTE_TITLES[pathname]) {
      document.title = ROUTE_TITLES[pathname];
    }
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <ToastContainer />
      <NetworkStatusBanner />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/feed" element={<PublicFeedPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/flow-map" element={<FoodFlowMapPage />} />
          <Route path="/heatmap" element={<HeatmapPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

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
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/donor/post-food"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorPostFoodPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/donor/track"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorTrackPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/donor/profile"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/receiver/feed"
            element={
              <ProtectedRoute allowedRoles={['receiver']}>
                <ReceiverFeedPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/receiver/map"
            element={
              <ProtectedRoute allowedRoles={['receiver']}>
                <ReceiverMapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/receiver/claims"
            element={
              <ProtectedRoute allowedRoles={['receiver']}>
                <ReceiverClaimsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/receiver/profile"
            element={
              <ProtectedRoute allowedRoles={['receiver']}>
                <ReceiverProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/volunteer/tasks"
            element={
              <ProtectedRoute allowedRoles={['volunteer']}>
                <VolunteerTasksPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="/error" element={<ServerErrorPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

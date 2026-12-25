const prefetched = new Set();

const ROUTE_IMPORTERS = {
  '/': () => import('@/features/public/HomePage.jsx'),
  '/how-it-works': () => import('@/features/public/HowItWorksPage.jsx'),
  '/impact': () => import('@/features/public/ImpactPage.jsx'),
  '/about': () => import('@/features/public/AboutPage.jsx'),
  '/terms': () => import('@/features/legal/TermsPage.jsx'),
  '/privacy': () => import('@/features/legal/PrivacyPage.jsx'),
  '/leaderboard': () => import('@/features/extensions/LeaderboardPage.jsx'),
  '/flow-map': () => import('@/features/extensions/FoodFlowMapPage.jsx'),
  '/heatmap': () => import('@/features/extensions/HeatmapPage.jsx'),
  '/login': () => import('@/features/auth/LoginPage.jsx'),
  '/signup': () => import('@/features/auth/SignupPage.jsx'),
  '/donor': () => import('@/features/donor/DonorDashboardPage.jsx'),
  '/donor/post-food': () => import('@/features/donor/DonorPostFoodPage.jsx'),
  '/donor/track': () => import('@/features/donor/DonorTrackPage.jsx'),
  '/donor/profile': () => import('@/features/donor/DonorProfilePage.jsx'),
  '/receiver': () => import('@/features/receiver/ReceiverFeedPage.jsx'),
  '/receiver/feed': () => import('@/features/receiver/ReceiverFeedPage.jsx'),
  '/receiver/map': () => import('@/features/receiver/ReceiverMapPage.jsx'),
  '/receiver/claims': () => import('@/features/receiver/ReceiverClaimsPage.jsx'),
  '/receiver/profile': () => import('@/features/receiver/ReceiverProfilePage.jsx'),
  '/volunteer': () => import('@/features/volunteer/VolunteerTasksPage.jsx'),
  '/volunteer/tasks': () => import('@/features/volunteer/VolunteerTasksPage.jsx'),
  '/admin': () => import('@/features/admin/AdminDashboardPage.jsx'),
  '/messages': () => import('@/features/messages/MessagesPage.jsx'),
  '/notifications': () => import('@/features/notifications/NotificationsPage.jsx'),
};

/**
 * Prefetches a lazy route chunk once on hover/focus/touchstart so navigation feels instant.
 */
export function prefetchRoute(path) {
  if (!path || prefetched.has(path)) return;
  const importer = ROUTE_IMPORTERS[path];
  if (!importer) return;
  prefetched.add(path);
  importer().catch(() => {
    prefetched.delete(path);
  });
}

import { Routes, Route, Navigate } from 'react-router-dom';
import ToastContainer from './components/ToastContainer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import HowItWorksPage from './pages/HowItWorksPage.jsx';
import ImpactPage from './pages/ImpactPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DonorDashboardPage from './pages/donor/DonorDashboardPage.jsx';
import DonorPostFoodPage from './pages/donor/DonorPostFoodPage.jsx';
import DonorTrackPage from './pages/donor/DonorTrackPage.jsx';
import DonorProfilePage from './pages/donor/DonorProfilePage.jsx';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/impact" element={<ImpactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />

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

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}

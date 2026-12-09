import { Routes, Route, Navigate } from 'react-router-dom';
import ToastContainer from './components/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import HowItWorksPage from './pages/HowItWorksPage';
import ImpactPage from './pages/ImpactPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import DonorDashboardPage from './pages/donor/DonorDashboardPage';
import DonorPostFoodPage from './pages/donor/DonorPostFoodPage';
import DonorTrackPage from './pages/donor/DonorTrackPage';
import DonorProfilePage from './pages/donor/DonorProfilePage';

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

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

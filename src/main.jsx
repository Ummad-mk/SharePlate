import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import './styles/style.css';
import { ThemeProvider } from '@/shared/context/ThemeContext.jsx';
import { ToastProvider } from '@/shared/context/ToastContext.jsx';
import { AuthProvider } from '@/shared/context/AuthContext.jsx';
import { DonationsProvider } from '@/shared/context/DonationsContext.jsx';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <DonationsProvider>
              <App />
            </DonationsProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);

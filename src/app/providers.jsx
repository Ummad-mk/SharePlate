import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, DonationsProvider, ThemeProvider, ToastProvider } from '@/shared/context';

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <DonationsProvider>{children}</DonationsProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

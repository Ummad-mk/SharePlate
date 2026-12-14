import { BrowserRouter } from 'react-router-dom';
import {
  AuthProvider,
  DonationsProvider,
  LanguageProvider,
  SocketProvider,
  ThemeProvider,
  ToastProvider
} from '@/shared/context';

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <SocketProvider>
                <DonationsProvider>{children}</DonationsProvider>
              </SocketProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

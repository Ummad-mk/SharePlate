import { BrowserRouter } from 'react-router-dom';
import {
  AuthProvider,
  DonationsProvider,
  SocketProvider,
  ThemeProvider,
  ToastProvider
} from '@/shared/context';

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <SocketProvider>
              <DonationsProvider>{children}</DonationsProvider>
            </SocketProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

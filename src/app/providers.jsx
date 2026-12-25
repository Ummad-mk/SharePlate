import { BrowserRouter } from 'react-router-dom';
import {
  AuthProvider,
  DonationsProvider,
  LanguageProvider,
  SocketProvider,
  ToastProvider
} from '@/shared/context';

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <SocketProvider>
              <DonationsProvider>{children}</DonationsProvider>
            </SocketProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

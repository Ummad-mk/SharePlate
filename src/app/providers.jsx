import { BrowserRouter } from 'react-router-dom';
import {
  AuthProvider,
  DonationsProvider,
  SocketProvider,
  ToastProvider
} from '@/shared/context';

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <DonationsProvider>{children}</DonationsProvider>
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

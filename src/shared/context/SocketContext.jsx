import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function SocketProvider({ children }) {
  const { currentUser } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const userId = currentUser?._id || currentUser?.id || null;

  useEffect(() => {
    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem('shareplate_jwt_v1') : null;
    const instance = io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
      auth: token ? { token } : {}
    });

    instance.on('connect', () => setConnected(true));
    instance.on('disconnect', () => setConnected(false));

    // Connect immediately when authenticated; defer anonymous browse socket so LCP is unaffected.
    let cancelIdle = null;
    if (token) {
      instance.connect();
    } else if (import.meta.env.VITE_SOCKET_URL) {
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(() => instance.connect(), { timeout: 1500 });
        cancelIdle = () => window.cancelIdleCallback?.(id);
      } else {
        const id = window.setTimeout(() => instance.connect(), 1000);
        cancelIdle = () => window.clearTimeout(id);
      }
    }

    setSocket(instance);
    return () => {
      cancelIdle?.();
      instance.disconnect();
      setConnected(false);
    };
  }, [userId]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}

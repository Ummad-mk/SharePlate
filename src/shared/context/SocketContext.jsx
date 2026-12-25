import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('shareplate_jwt_v1');
    const instance = io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
      auth: token ? { token } : {}
    });

    instance.on('connect', () => setConnected(true));
    instance.on('disconnect', () => setConnected(false));

    // Defer initial WebSocket connect until browser is idle so it never competes with LCP/first paint.
    let cancelIdle = null;
    if (import.meta.env.VITE_SOCKET_URL || token) {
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
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}

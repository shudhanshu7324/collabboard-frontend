import { useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { useAuthStore } from '@/features/auth/store';
import { connectSocket, disconnectSocket } from '@/lib/socket';

function SocketManager() {
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (accessToken) connectSocket(accessToken);
    else disconnectSocket();
    return () => disconnectSocket();
  }, [accessToken]);

  return null;
}

export function Providers({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <SocketManager />
      {children}
      <Toaster />
    </ThemeProvider>
  );
}

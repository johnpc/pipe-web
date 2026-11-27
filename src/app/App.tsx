import { QueryClientProvider } from '@tanstack/react-query';
import { useMemo, type ReactNode } from 'react';
import { RouterProvider } from 'react-router';
import { LibraryProvider } from '../core/library/LibraryProvider';
import { PlayerProvider } from '../core/player/react/PlayerProvider';
import { SettingsProvider } from '../core/settings/SettingsProvider';
import { E2EBridge } from './E2EBridge';
import { createQueryClient } from './queryClient';
import { createRouter } from './router';

export function App(): ReactNode {
  const client = useMemo(() => createQueryClient(), []);
  const router = useMemo(() => createRouter(), []);
  return (
    <QueryClientProvider client={client}>
      <SettingsProvider>
        <LibraryProvider>
          <PlayerProvider>
            <E2EBridge />
            <RouterProvider router={router} />
          </PlayerProvider>
        </LibraryProvider>
      </SettingsProvider>
    </QueryClientProvider>
  );
}

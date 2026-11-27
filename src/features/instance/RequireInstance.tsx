import type { ReactNode } from 'react';
import { isConfigured } from '../../core/settings/settings';
import { useSettings } from '../../core/settings/useSettings';
import { InstanceSetupScreen } from './InstanceSetupScreen';

/** Network-backed screens render the setup screen until an instance is chosen (pipe's OfflineLogic.screen). */
export function RequireInstance({ children }: { children: ReactNode }): ReactNode {
  const { settings } = useSettings();
  return isConfigured(settings) ? children : <InstanceSetupScreen />;
}

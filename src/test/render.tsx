// The shared render harness: every provider the app mounts, over in-memory
// storage, a fake engine and a MemoryRouter, so component tests assert on what
// the user sees and on controller state rather than on implementation details.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { memoryStorage } from '../core/kv/kv';
import { createLibrary, type Library } from '../core/library/library';
import { LibraryProvider } from '../core/library/LibraryProvider';
import { createPlayerController, type PlayerController } from '../core/player/controller/controller';
import { createFakeEngine, type FakeEngine } from '../core/player/engine/fakeEngine';
import { PlayerProvider } from '../core/player/react/PlayerProvider';
import { DEFAULT_SETTINGS, SETTINGS_KEY, type Settings } from '../core/settings/settings';
import { SettingsProvider } from '../core/settings/SettingsProvider';
import { createSettingsStore } from '../core/settings/settingsStore';
import { SettingsStoreContext } from '../core/settings/settingsContext';
import type { Store } from '../core/store/store';
import { FIXTURE_INSTANCE, fixtures } from './pipedFetch';

export interface RenderAppOptions {
  /** Initial location; defaults to '/'. */
  route?: string;
  /** Merged over the defaults; the fixture instance is set unless overridden. */
  settings?: Partial<Settings>;
  library?: Library;
  engine?: FakeEngine;
  /** Extra `path → element` routes so navigation away from `ui` can be asserted. */
  routes?: Record<string, ReactNode>;
}

export interface RenderedApp extends RenderResult {
  engine: FakeEngine;
  library: Library;
  controller: PlayerController;
  settings: Store<Settings>;
  client: QueryClient;
  /** Lets the controller's resolve/load promises settle. */
  flush: () => Promise<void>;
}

export function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0, staleTime: 0 } } });
}

export async function flushPromises(): Promise<void> {
  for (let i = 0; i < 4; i += 1) await Promise.resolve();
}

/** `ui` alone inside the router, or `ui` at "*" beside the extra `routes`. */
function routed(ui: ReactNode, routes?: Record<string, ReactNode>): ReactNode {
  if (!routes) return ui;
  return (
    <Routes>
      {Object.entries(routes).map(([path, element]) => (
        <Route key={path} path={path} element={element} />
      ))}
      <Route path="*" element={ui} />
    </Routes>
  );
}

export function renderApp(ui: ReactNode, options: RenderAppOptions = {}): RenderedApp {
  const storage = memoryStorage();
  storage.setItem(
    SETTINGS_KEY,
    JSON.stringify({ ...DEFAULT_SETTINGS, instance: FIXTURE_INSTANCE, ...options.settings }),
  );
  const engine = options.engine ?? createFakeEngine();
  const library = options.library ?? createLibrary(memoryStorage());
  let settings: Store<Settings> | null = null;
  const controller = createPlayerController({
    engine,
    library,
    storage,
    settings: () => (settings ?? createSettingsStore(storage)).get(),
    resolve: async () => fixtures.streams,
    sponsors: async () => [],
  });
  const client = createTestQueryClient();
  const wrap = (node: ReactNode): ReactNode => (
    <QueryClientProvider client={client}>
      <SettingsProvider storage={storage}>
        <SettingsStoreContext.Consumer>
          {(store) => {
            settings = store;
            return null;
          }}
        </SettingsStoreContext.Consumer>
        <LibraryProvider library={library}>
          <PlayerProvider controller={controller}>
            <MemoryRouter initialEntries={[options.route ?? '/']}>
              {routed(node, options.routes)}
            </MemoryRouter>
          </PlayerProvider>
        </LibraryProvider>
      </SettingsProvider>
    </QueryClientProvider>
  );
  const result = render(wrap(ui));
  if (!settings) throw new Error('SettingsProvider did not mount');
  return {
    ...result,
    rerender: (next: ReactNode) => result.rerender(wrap(next)),
    engine,
    library,
    controller,
    settings,
    client,
    flush: flushPromises,
  };
}

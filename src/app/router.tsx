import { createBrowserRouter, type RouteObject } from 'react-router';
import { AppShell } from './AppShell';
import { FeedScreen } from '../features/feed/FeedScreen';
import { SearchScreen } from '../features/search/SearchScreen';
import { RecentsScreen } from '../features/library/RecentsScreen';
import { FollowingScreen } from '../features/library/FollowingScreen';
import { SavedScreen } from '../features/library/SavedScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { WatchScreen } from '../features/detail/WatchScreen';
import { ChannelScreen } from '../features/channel/ChannelScreen';
import { PlaylistScreen } from '../features/playlist/PlaylistScreen';
import { YoutubeRedirect } from './YoutubeRedirect';

/**
 * YouTube's own URL shapes, so swapping youtube.com for this host keeps a link working:
 * `/watch?v=`, `/playlist?list=`, `/channel/:id` are real routes; every other YouTube
 * form (`/shorts/:id`, youtu.be's `/:id`, `/@handle`, `/results?search_query=`, `/feed/*` …)
 * is mapped by the catch-all (see youtubeUrls.ts).
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <FeedScreen /> },
      { path: 'search', element: <SearchScreen /> },
      { path: 'recents', element: <RecentsScreen /> },
      { path: 'following', element: <FollowingScreen /> },
      { path: 'saved', element: <SavedScreen /> },
      { path: 'settings', element: <SettingsScreen /> },
      { path: 'watch', element: <WatchScreen /> },
      { path: 'channel/:id', element: <ChannelScreen /> },
      { path: 'playlist', element: <PlaylistScreen /> },
      { path: '*', element: <YoutubeRedirect /> },
    ],
  },
];

export function createRouter(): ReturnType<typeof createBrowserRouter> {
  return createBrowserRouter(routes, { basename: import.meta.env.BASE_URL.replace(/\/$/, '') });
}

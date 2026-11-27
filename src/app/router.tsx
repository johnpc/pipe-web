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
      { path: 'watch/:id', element: <WatchScreen /> },
      { path: 'channel/:id', element: <ChannelScreen /> },
      { path: 'playlist/:id', element: <PlaylistScreen /> },
    ],
  },
];

export function createRouter(): ReturnType<typeof createBrowserRouter> {
  return createBrowserRouter(routes, { basename: import.meta.env.BASE_URL.replace(/\/$/, '') });
}

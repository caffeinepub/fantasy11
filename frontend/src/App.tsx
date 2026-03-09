import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import AppLayout from './components/layout/AppLayout';
import MatchLobbyPage from './pages/MatchLobbyPage';
import MatchDetailPage from './pages/MatchDetailPage';
import ContestLobbyPage from './pages/ContestLobbyPage';
import ContestDetailPage from './pages/ContestDetailPage';
import TeamBuilderPage from './pages/TeamBuilderPage';
import MyEntriesPage from './pages/MyEntriesPage';
import EntryDetailPage from './pages/EntryDetailPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AdminScoringPage from './pages/admin/AdminScoringPage';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import { Toaster } from '@/components/ui/sonner';

const rootRoute = createRootRoute({
  component: () => (
    <>
      <ProfileSetupModal />
      <AppLayout />
      <Toaster />
    </>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: MatchLobbyPage,
});

const matchDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/match/$matchId',
  component: MatchDetailPage,
});

const contestLobbyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/match/$matchId/contests',
  component: ContestLobbyPage,
});

const contestDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contest/$contestId',
  component: ContestDetailPage,
});

const teamBuilderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contest/$contestId/team',
  component: TeamBuilderPage,
});

const myEntriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/my-entries',
  component: MyEntriesPage,
});

const entryDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/entry/$entryId',
  component: EntryDetailPage,
});

const leaderboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contest/$contestId/leaderboard',
  component: LeaderboardPage,
});

const adminScoringRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/scoring',
  component: AdminScoringPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  matchDetailRoute,
  contestLobbyRoute,
  contestDetailRoute,
  teamBuilderRoute,
  myEntriesRoute,
  entryDetailRoute,
  leaderboardRoute,
  adminScoringRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}

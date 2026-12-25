import { HashRouter, Link, Route, Routes } from 'react-router-dom';
import { UiProvider } from './hooks/useUi';
import { GameProvider } from './hooks/useGame';
import { Layout } from './components/Layout';
import { Onboarding } from './components/Onboarding';
import { EmptyState } from './components/ui';
import { Dashboard } from './pages/Dashboard';
import { WorldsPage, WorldOverview } from './pages/Worlds';
import { LessonPage, MissionPage } from './pages/ActivityPages';
import { LabsPage, LabPage } from './pages/Labs';
import { SqlPage, PythonPage, PlaywrightPage } from './pages/Playgrounds';
import { AchievementsPage } from './pages/Achievements';
import { ProfilePage } from './pages/Profile';
import { ReportPage } from './pages/Report';
import { SettingsPage } from './pages/Settings';
import { HubPage, HubLessonPage, HubTopicPage, HubCasePage } from './pages/LessonHub';

function NotFound() {
  return <EmptyState icon="Compass" title="404 — Looks like you got lost" body="There is no page at this address." action={<Link to="/" className="text-cyan-300 underline">Back to Dashboard</Link>} />;
}

export default function App() {
  return (
    <HashRouter>
      <UiProvider>
        <GameProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/worlds" element={<WorldsPage />} />
              <Route path="/world/:worldId" element={<WorldOverview />} />
              <Route path="/lesson/:id" element={<LessonPage />} />
              <Route path="/mission/:id" element={<MissionPage />} />
              <Route path="/hub" element={<HubPage />} />
              <Route path="/hub/lesson/:id" element={<HubLessonPage />} />
              <Route path="/hub/topic/:id" element={<HubTopicPage />} />
              <Route path="/hub/case/:id" element={<HubCasePage />} />
              <Route path="/labs" element={<LabsPage />} />
              <Route path="/labs/:simId" element={<LabPage />} />
              <Route path="/playground/sql" element={<SqlPage />} />
              <Route path="/playground/python" element={<PythonPage />} />
              <Route path="/playground/playwright" element={<PlaywrightPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
          <Onboarding />
        </GameProvider>
      </UiProvider>
    </HashRouter>
  );
}

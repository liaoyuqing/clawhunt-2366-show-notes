import { Navigate, Route, Routes } from 'react-router-dom';
import { ProjectListPage } from './pages/ProjectListPage';
import { ShowNotesPage } from './pages/ShowNotesPage';

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-bar">
        <span className="app-bar__brand">会员空间平台</span>
        <span className="app-bar__divider" aria-hidden="true">
          /
        </span>
        <span className="app-bar__module">个人 IP 内容助手</span>
        <span className="app-bar__spacer" />
        <span className="app-bar__user">编辑 林知远</span>
      </header>
      <Routes>
        <Route path="/" element={<Navigate to="/workbench/ip/projects" replace />} />
        <Route path="/workbench/ip/projects" element={<ProjectListPage />} />
        <Route path="/workbench/ip/projects/:projectId/show-notes" element={<ShowNotesPage />} />
        <Route path="*" element={<Navigate to="/workbench/ip/projects" replace />} />
      </Routes>
    </div>
  );
}

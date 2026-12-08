import { useEffect, useState } from 'react';
import { Loading, Tag } from 'tdesign-react';
import { Link } from 'react-router-dom';
import { showNotesApi } from '../api';
import type { ProjectSummary } from '../api/types';
import { formatDateTime } from '../lib/format';
import type { ReviewStatus } from '../types';

const STATUS_LABEL: Record<ReviewStatus, { text: string; theme: 'default' | 'primary' | 'success' | 'danger' }> = {
  draft: { text: '草稿', theme: 'default' },
  in_review: { text: '审核中', theme: 'primary' },
  approved: { text: '已通过', theme: 'success' },
  rejected: { text: '已驳回', theme: 'danger' },
};

export function ProjectListPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    showNotesApi
      .listProjects()
      .then((list) => {
        if (alive) setProjects(list);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="page page--list" data-testid="project-list-page">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="面包屑">
          <Link to="/workbench/ip/projects">工作台</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">节目介绍</span>
        </nav>
        <div className="page-header__row">
          <div className="page-header__text">
            <h1 className="page-header__title">节目介绍工作台</h1>
            <p className="page-header__meta">演示数据：4 个虚构项目，覆盖草稿、审核中、已通过、已驳回四种审核状态。</p>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="page-state" data-testid="project-loading">
          <Loading />
          <p className="field-hint">正在加载项目…</p>
        </div>
      ) : (
        <ul className="project-list">
          {projects.map((project) => {
            const label = STATUS_LABEL[project.status];
            return (
              <li key={project.projectId}>
                <Link className="project-card" to={'/workbench/ip/projects/' + project.projectId + '/show-notes'} data-testid={'project-card-' + project.projectId}>
                  <div className="project-card__top">
                    <Tag theme={label.theme} variant="light-outline">
                      {label.text}
                    </Tag>
                    {project.isStale ? <Tag theme="warning" variant="light">转写稿已更新</Tag> : null}
                    <span className="project-card__version">v{project.version}</span>
                  </div>
                  <h2 className="project-card__title">{project.episodeTitle}</h2>
                  <p className="project-card__meta">
                    嘉宾 {project.guestName}（{project.guestCompany}） · {project.chapterCount} 个章节 · 更新于 {formatDateTime(project.updatedAt)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

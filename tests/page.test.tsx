import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ShowNotesPage } from '../src/pages/ShowNotesPage';

function renderPage(projectId: string) {
  return render(
    <MemoryRouter initialEntries={['/workbench/ip/projects/' + projectId + '/show-notes']}>
      <Routes>
        <Route path="/workbench/ip/projects/:projectId/show-notes" element={<ShowNotesPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function findPage() {
  return screen.findByTestId('show-notes-page');
}

describe('show notes page', () => {
  it('renders the draft project with stale warning', async () => {
    renderPage('ip-2026-101');
    await findPage();
    expect(screen.getByTestId('status-chip')).toHaveAttribute('data-status', 'draft');
    expect(screen.getByTestId('stale-alert')).toHaveTextContent('转写稿已修改');
    expect(screen.getByTestId('chapter-editor')).toBeInTheDocument();
  });

  it('surfaces a non-increasing chapter time as an inline error', async () => {
    renderPage('ip-2026-101');
    await findPage();
    const firstValue = within(screen.getByTestId('chapter-time-0')).getByRole('textbox').getAttribute('value') ?? '00:00';
    const second = within(screen.getByTestId('chapter-time-1')).getByRole('textbox');
    fireEvent.change(second, { target: { value: firstValue } });
    const error = await screen.findByTestId('chapter-time-error-1');
    expect(error).toHaveTextContent('需大于上一章');
    expect(screen.getByTestId('chapter-row-1')).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByTestId('btn-save').className).toContain('t-is-disabled');
  });

  it('marks an over-long intro red and disables saving', async () => {
    renderPage('ip-2026-101');
    await findPage();
    const intro = within(screen.getByTestId('intro-input')).getByRole('textbox');
    fireEvent.change(intro, { target: { value: '字'.repeat(301) } });
    const counter = await screen.findByTestId('intro-counter');
    expect(counter).toHaveAttribute('data-state', 'over');
    expect(counter).toHaveTextContent('301 / 300');
    expect(screen.getByTestId('intro-error')).toBeInTheDocument();
    expect(screen.getByTestId('btn-save').className).toContain('t-is-disabled');
  });

  it('never offers a direct publish or send action', async () => {
    renderPage('ip-2026-102');
    await findPage();
    const labels = Array.from(document.querySelectorAll('button, [role="button"], .t-button')).map((button) =>
      (button.textContent ?? '').trim(),
    );
    expect(labels.some((label) => /发布|发送|推送|公开|导出/.test(label))).toBe(false);
    expect(screen.getByTestId('btn-submit')).toBeInTheDocument();
  });
});

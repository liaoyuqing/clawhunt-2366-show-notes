#!/usr/bin/env node
/**
 * Captures the review-state and validation screenshots with a real Chromium
 * render of the production build, and writes the matching text evidence log
 * to docs/checks/ac-states.log.
 *
 * Usage: npm run build && node scripts/capture.mjs
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(process.argv[2] ?? '.');
const shotsDir = join(root, 'docs', 'screenshots');
const checksDir = join(root, 'docs', 'checks');
const distDir = join(root, 'dist');
const PORT = 5184;
const BASE = 'http://127.0.0.1:' + PORT;

if (!existsSync(distDir)) {
  console.error('缺少 dist/，请先执行 npm run build');
  process.exit(1);
}

mkdirSync(shotsDir, { recursive: true });
mkdirSync(checksDir, { recursive: true });

const lines = [];
const record = (line) => {
  lines.push(line);
  console.log(line);
};

const STATUS_CASES = [
  { key: 'draft', id: 'ip-2026-101', chip: '草稿', stale: true, file: '01-draft-stale.png' },
  { key: 'in_review', id: 'ip-2026-102', chip: '审核中', stale: false, file: '02-in-review.png' },
  { key: 'approved', id: 'ip-2026-103', chip: '已通过', stale: false, file: '03-approved.png' },
  { key: 'rejected', id: 'ip-2026-104', chip: '已驳回', stale: false, file: '04-rejected.png' },
];

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
  cwd: root,
  stdio: 'ignore',
});

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(BASE + '/');
      if (response.ok) return;
    } catch {
      // server not ready yet
    }
    await new Promise((done) => setTimeout(done, 500));
  }
  throw new Error('vite preview 未在 30 秒内就绪');
}

function stopServer() {
  try {
    server.kill();
  } catch {
    // ignore
  }
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, locale: 'zh-CN' });

  const goto = async (projectId) => {
    await page.goto(BASE + '/workbench/ip/projects/' + projectId + '/show-notes', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="show-notes-page"]');
    await page.waitForTimeout(300);
  };

  const shoot = async (file, fullPage) => {
    const target = join(shotsDir, file);
    if (fullPage) {
      const height = await page.evaluate(() => Math.min(2600, Math.ceil(document.documentElement.scrollHeight)));
      await page.setViewportSize({ width: 1440, height });
      await page.waitForTimeout(250);
    } else {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.waitForTimeout(250);
    }
    await page.screenshot({ path: target });
    console.log('SHOT ' + target);
  };

  for (const item of STATUS_CASES) {
    await goto(item.id);
    const chip = page.locator('[data-testid="status-chip"]');
    const statusAttr = await chip.getAttribute('data-status');
    const chipText = (await chip.innerText()).trim();
    const guestText = (await page.locator('[data-testid="guest-chip"]').innerText()).trim();
    const staleCount = await page.locator('[data-testid="stale-alert"]').count();
    const rejectionCount = await page.locator('[data-testid="rejection-alert"]').count();
    record(
      'AC=AC3 | 状态项=审核状态 ' +
        item.key +
        ' | 期望值=徽标「' +
        item.chip +
        '」' +
        (item.stale ? '且显示转写稿过期警示' : '且不显示转写稿过期警示') +
        ' | 实测值=data-status=' +
        statusAttr +
        '；徽标=' +
        chipText +
        '；嘉宾=' +
        guestText +
        '；过期警示=' +
        (staleCount ? '显示' : '未显示') +
        '；驳回意见=' +
        (rejectionCount ? '显示' : '未显示') +
        ' | 证据文件=docs/screenshots/' +
        item.file,
    );
    if (statusAttr !== item.key) throw new Error('状态不符：期望 ' + item.key + '，实际 ' + statusAttr);
    if (item.stale !== Boolean(staleCount)) throw new Error('过期警示与预期不符：' + item.key);
    await shoot(item.file, true);
  }

  await goto('ip-2026-101');
  const firstTime = await page.locator('[data-testid="chapter-time-0"] input').inputValue();
  await page.locator('[data-testid="chapter-time-1"] input').fill(firstTime);
  await page.waitForSelector('[data-testid="chapter-time-error-1"]');
  const timeError = (await page.locator('[data-testid="chapter-time-error-1"]').innerText()).trim();
  const invalidRow = await page.locator('[data-testid="chapter-row-1"]').getAttribute('data-invalid');
  record(
    'AC=AC1 | 状态项=第二章起始时间填为第一章的 ' +
      firstTime +
      ' | 期望值=即时报错且该行标记为无效 | 实测值=错误文案「' +
      timeError +
      '」；row data-invalid=' +
      invalidRow +
      ' | 证据文件=docs/screenshots/06-chapter-time-non-increasing.png',
  );
  if (!timeError.includes('需大于上一章')) throw new Error('章节时间错误文案不符合预期：' + timeError);
  await shoot('06-chapter-time-non-increasing.png', true);

  await goto('ip-2026-101');
  const versionBefore = (await page.locator('[data-testid="episode-meta"]').innerText()).match(/当前 v(\d+)/);
  const intro = page.locator('[data-testid="intro-input"] textarea');
  await intro.fill('超出上限的虚构简介样例。'.repeat(40).slice(0, 301));
  await page.waitForFunction(() => document.querySelector('[data-testid="intro-counter"]')?.getAttribute('data-state') === 'over');
  const counterText = (await page.locator('[data-testid="intro-counter"]').innerText()).trim();
  const counterState = await page.locator('[data-testid="intro-counter"]').getAttribute('data-state');
  const saveButton = page.locator('[data-testid="btn-save"]');
  const saveClass = (await saveButton.getAttribute('class')) ?? '';
  const saveTag = await saveButton.evaluate((el) => el.tagName.toLowerCase());
  await saveButton.click({ force: true }).catch(() => undefined);
  await page.waitForTimeout(300);
  const versionAfter = (await page.locator('[data-testid="episode-meta"]').innerText()).match(/当前 v(\d+)/);
  record(
    'AC=AC2 | 状态项=节目简介输入 301 字 | 期望值=计数标红(over)且保存不可用 | 实测值=计数「' +
      counterText +
      '」；data-state=' +
      counterState +
      '；保存按钮=' +
      saveTag +
      '；class 含 t-is-disabled=' +
      saveClass.includes('t-is-disabled') +
      '；点击后版本 ' +
      (versionBefore ? versionBefore[1] : '?') +
      ' → ' +
      (versionAfter ? versionAfter[1] : '?') +
      ' | 证据文件=docs/screenshots/05-intro-over-300.png',
  );
  if (counterState !== 'over') throw new Error('计数器未标红');
  if (!saveClass.includes('t-is-disabled')) throw new Error('保存按钮未禁用');
  if (versionBefore && versionAfter && versionBefore[1] !== versionAfter[1]) throw new Error('禁用状态下仍保存成功');
  await shoot('05-intro-over-300.png', true);

  await goto('ip-2026-101');
  const buttonLabels = await page.locator('button, [role="button"], .t-button').allInnerTexts();
  const publishLabels = buttonLabels.map((label) => label.trim()).filter((label) => /发布|发送|推送|公开|分享/.test(label));
  record(
    'AC=AC4 | 状态项=页面全部按钮文案 | 期望值=0 处对外发布/发送类入口 | 实测值=按钮 ' +
      buttonLabels.length +
      ' 个，命中 ' +
      publishLabels.length +
      ' 处' +
      (publishLabels.length ? '：' + publishLabels.join('、') : '') +
      ' | 证据文件=docs/screenshots/07-no-publish-buttons.png',
  );
  if (publishLabels.length > 0) throw new Error('页面出现发布/发送类按钮：' + publishLabels.join('、'));
  await shoot('07-no-publish-buttons.png', false);

  await goto('ip-2026-101');
  await page.locator('[data-testid="btn-history"]').click();
  await page.waitForSelector('[data-testid="version-diff"]');
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(shotsDir, '08-history-diff.png') });
  console.log('SHOT ' + join(shotsDir, '08-history-diff.png'));
  await page.locator('[data-testid="btn-history-close"]').click();
  await page.waitForTimeout(300);

  await page.locator('[data-testid="btn-regenerate"]').click();
  await page.waitForSelector('[data-testid="regen-note-input"]');
  await page.locator('[data-testid="regen-note-input"] textarea').fill('补充嘉宾在选品环节的具体案例，并压缩行业术语。');
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(shotsDir, '09-regenerate-dialog.png') });
  console.log('SHOT ' + join(shotsDir, '09-regenerate-dialog.png'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  await page.goto(BASE + '/workbench/ip/projects', { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="project-list-page"]');
  await page.waitForSelector('[data-testid="project-card-ip-2026-101"]');
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: join(shotsDir, '10-project-list.png') });
  console.log('SHOT ' + join(shotsDir, '10-project-list.png'));

  writeFileSync(join(checksDir, 'ac-states.log'), lines.join('\n') + '\n', 'utf8');
  console.log('LOG ' + join(checksDir, 'ac-states.log'));
} finally {
  if (browser) await browser.close();
  stopServer();
}

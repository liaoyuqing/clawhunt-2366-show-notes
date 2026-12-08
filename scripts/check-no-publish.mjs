#!/usr/bin/env node
/**
 * AC4 code check: the workbench must not offer any direct publish / send
 * action. The page only saves人工版本 and submits for review, so the source
 * tree must contain neither publish-flavoured copy nor outbound requests.
 *
 * Usage:
 *   node scripts/check-no-publish.mjs [root]
 *   node scripts/check-no-publish.mjs --self-test
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const RULES = [
  { id: 'publish-copy', pattern: /发布|发送|推送|对外公开|一键上线|立即分享/g },
  { id: 'outbound-call', pattern: /\bfetch\s*\(|\baxios\b|XMLHttpRequest|navigator\.sendBeacon/g },
];

function scanText(text) {
  const hits = [];
  for (const rule of RULES) {
    const re = new RegExp(rule.pattern.source, 'g');
    let match = re.exec(text);
    while (match) {
      hits.push({ rule: rule.id, needle: match[0], index: match.index });
      match = re.exec(text);
    }
  }
  return hits;
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

if (process.argv.includes('--self-test')) {
  const sample = 'export const PublishButton = () => <button onClick={() => fetch("/api/publish")}>立即发布</button>;';
  const hits = scanText(sample);
  const ok = hits.length >= 2;
  console.log('自检示例命中 ' + hits.length + ' 处（期望 >= 2）：' + hits.map((hit) => hit.needle).join('、'));
  console.log(ok ? '自检通过：禁用词规则会命中反向用例' : '自检失败：规则未命中反向用例');
  process.exit(ok ? 0 : 1);
}

const root = resolve(process.argv[2] ?? '.');
const srcDir = join(root, 'src');
const files = walk(srcDir).filter((file) => /\.(ts|tsx)$/.test(file));
let total = 0;

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const hit of scanText(text)) {
    total += 1;
    const line = text.slice(0, hit.index).split('\n').length;
    console.log('FAIL [' + hit.rule + '] ' + relative(root, file) + ':' + line + ' 「' + hit.needle + '」');
  }
}

console.log('扫描 ' + files.length + ' 个源文件，禁用文案/外呼调用违规 ' + total + ' 处');
process.exit(total === 0 ? 0 : 1);

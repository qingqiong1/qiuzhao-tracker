import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');

test('编辑弹窗有基本信息、面试准备、面试复盘三个页签', () => {
  assert.match(html, /data-tab="basic"/);
  assert.match(html, /data-tab="prep"/);
  assert.match(html, /data-tab="review"/);
  assert.match(html, /基本信息/);
  assert.match(html, /面试准备/);
  assert.match(html, /面试复盘/);
});

test('准备与复盘文本框 id 为 fPrepMd 与 fReviewMd', () => {
  assert.match(html, /id="fPrepMd"/);
  assert.match(html, /id="fReviewMd"/);
});

test('collectForm 读取 prepMd 与 reviewMd', () => {
  assert.match(html, /prepMd:\s*mdField\(\$\('fPrepMd'\)/);
  assert.match(html, /reviewMd:\s*mdField\(\$\('fReviewMd'\)/);
});

test('列表与看板搜索包含 prepMd 与 reviewMd', () => {
  assert.match(html, /mdField\(it\.prepMd\).*mdField\(it\.reviewMd\)|it\.prepMd.*it\.reviewMd/);
  const filteredIdx = html.indexOf('function filtered');
  const filteredBlock = html.slice(filteredIdx, filteredIdx + 800);
  assert.match(filteredBlock, /prepMd/);
  assert.match(filteredBlock, /reviewMd/);
  const kanbanIdx = html.indexOf('function renderKanban');
  const kanbanBlock = html.slice(kanbanIdx, kanbanIdx + 1200);
  assert.match(kanbanBlock, /prepMd/);
  assert.match(kanbanBlock, /reviewMd/);
});

test('CSV 表头不含面试准备与面试复盘', () => {
  const m = html.match(/const head = \[([^\]]+)\]/);
  assert.ok(m, '应存在 CSV head 数组');
  assert.doesNotMatch(m[1], /面试准备/);
  assert.doesNotMatch(m[1], /面试复盘/);
});

test('Markdown 导入控件 accept 包含 .md', () => {
  assert.match(html, /id="prepFile"[^>]*accept="[^"]*\.md/);
  assert.match(html, /id="reviewFile"[^>]*accept="[^"]*\.md/);
});

test('APP_VERSION 为 1.1.0', () => {
  assert.match(html, /<meta name="app-version" content="1\.1\.0"/);
  assert.match(html, /const APP_VERSION = '1\.1\.0'/);
});

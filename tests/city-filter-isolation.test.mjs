import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');

test('表单城市输入框不得复用工具栏筛选的 id="fCity"', () => {
  const formCity = html.match(/城市<input id="([^"]+)"/);
  assert.ok(formCity, '应存在表单城市输入框');
  assert.notEqual(formCity[1], 'fCity', '填写投递城市时不应改写看板城市筛选');
});

test('工具栏城市筛选仍使用 id="fCity"', () => {
  assert.match(html, /<select id="fCity">/);
});

test('保存表单时读取的是表单城市字段，而不是筛选下拉框', () => {
  const formCity = html.match(/城市<input id="([^"]+)"/);
  assert.ok(formCity);
  assert.match(html, new RegExp(String.raw`city:\s*\$\('` + formCity[1] + String.raw`'\)\.value`));
});

test('城市筛选 change 处理只作用于工具栏，避免弹层输入误触发', () => {
  const guard = html.indexOf("if (t.closest('#filters'))");
  const cityHandler = html.indexOf("if (t.id === 'fCity')");
  assert.ok(guard > 0, '筛选 change 应限制在 #filters 内');
  assert.ok(cityHandler > guard, 'fCity 处理应位于 #filters 守卫之后');
  const starHandler = html.indexOf("if (t.id === 'fStar')");
  const blockEnd = html.indexOf('}', starHandler);
  assert.ok(cityHandler < blockEnd, 'fCity 处理应包在 #filters 守卫块内');
});

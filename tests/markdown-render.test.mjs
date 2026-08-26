import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');

function extractFunction(src, name) {
  const re = new RegExp('function\\s+' + name + '\\s*\\(');
  const m = src.match(re);
  if (!m) throw new Error('missing function ' + name);
  const start = m.index;
  let i = src.indexOf('{', start);
  let depth = 0;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  throw new Error('unclosed function ' + name);
}

function loadMd() {
  const src = ['esc', 'mdField', 'mdSafeHref', 'renderInline', 'mdSplitRow', 'mdIsTableSep', 'renderMd', 'mdTags', 'mdFileName']
    .map((name) => extractFunction(html, name)).join(';\n');
  return new Function(src + ';\nreturn { esc, mdField, mdSafeHref, renderInline, renderMd, mdFileName, mdTags };')();
}

test('index.html 定义 mdField 与 renderMd', () => {
  assert.match(html, /function mdField\s*\(/);
  assert.match(html, /function renderMd\s*\(/);
});

test('mdField 把非字符串当成空字符串', () => {
  const { mdField } = loadMd();
  assert.equal(mdField(undefined), '');
  assert.equal(mdField(null), '');
  assert.equal(mdField(1), '');
  assert.equal(mdField('abc'), 'abc');
});

test('renderMd 把 ATX 标题渲染为对应层级', () => {
  const { renderMd } = loadMd();
  assert.match(renderMd('# 标题'), /<h1>标题<\/h1>/);
  assert.match(renderMd('## 二级'), /<h2>二级<\/h2>/);
});

test('renderMd 把无序列表渲染为 ul/li', () => {
  const { renderMd } = loadMd();
  const out = renderMd('- a\n- b');
  assert.match(out, /<ul>/);
  assert.match(out, /<li>a<\/li>/);
  assert.match(out, /<li>b<\/li>/);
});

test('renderMd 把围栏代码块转义后放入 pre/code', () => {
  const { renderMd } = loadMd();
  const out = renderMd('```\nconst x = 1 < 2;\n```');
  assert.match(out, /<pre><code>/);
  assert.match(out, /const x = 1 &lt; 2;/);
  assert.doesNotMatch(out, /<script>/i);
});

test('renderMd 渲染 GFM 表格', () => {
  const { renderMd } = loadMd();
  const out = renderMd('| 列A | 列B |\n| --- | --- |\n| 1 | 2 |');
  assert.match(out, /<table>/);
  assert.match(out, /<th>列A<\/th>/);
  assert.match(out, /<td>1<\/td>/);
});

test('renderMd 转义 script 标签，不插入真实 script', () => {
  const { renderMd } = loadMd();
  const out = renderMd('<script>alert(1)</script>');
  assert.doesNotMatch(out, /<script>/i);
  assert.match(out, /&lt;script&gt;/);
});

test('renderMd 不把 javascript 协议做成可点击链接', () => {
  const { renderMd } = loadMd();
  const out = renderMd('[x](javascript:alert(1))');
  assert.doesNotMatch(out, /href\s*=\s*["']javascript:/i);
  assert.doesNotMatch(out, /<a\b[^>]*javascript:/i);
});

test('renderMd 只允许 http/https 链接', () => {
  const { renderMd } = loadMd();
  const out = renderMd('[ok](https://example.com)');
  assert.match(out, /<a href="https:\/\/example.com"/);
});

test('mdFileName 去掉非法文件名字符', () => {
  const { mdFileName } = loadMd();
  const name = mdFileName('字节/跳动', '后端', 'prep');
  assert.equal(name.includes('/'), false);
  assert.match(name, /\.md$/);
  assert.match(name, /面试准备/);
});

test('mdTags 仅在内容非空时输出标记', () => {
  const { mdTags } = loadMd();
  assert.equal(mdTags({}), '');
  assert.match(mdTags({ prepMd: '  x  ' }), /准备/);
  assert.doesNotMatch(mdTags({ prepMd: '  x  ' }), /复盘/);
  assert.match(mdTags({ prepMd: 'a', reviewMd: 'b' }), /准备/);
  assert.match(mdTags({ prepMd: 'a', reviewMd: 'b' }), /复盘/);
});

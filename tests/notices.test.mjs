import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkedText, findNotices, noticeStatus } from '../public/support-map/assets/wmm-support-search.mjs';

const catalog = JSON.parse(readFileSync('public/support-map/assets/wmm-support-catalog.json', 'utf8'));
const page = readFileSync('public/support-map/notices/index.html', 'utf8');
const day = /^\d{4}-\d{2}-\d{2}$/;

test('every notice has a unique id, an https source and a readable period', () => {
  assert.equal(new Set(catalog.notices.map((n) => n.id)).size, catalog.notices.length);
  for (const n of catalog.notices) {
    assert.ok(n.url.startsWith('https://') && n.title && n.agency && n.summary, n.id);
    if (n.start || n.end) assert.ok(day.test(n.start) && day.test(n.end) && n.start <= n.end, n.id);
    if (n.checkedOn) assert.match(n.checkedOn, day);
  }
});

test('status follows the calendar on both sides of a deadline', () => {
  const voucher = catalog.notices.find((n) => n.id === 'export-voucher-industry-2027');
  assert.deepEqual(['2026-12-20', '2026-12-21', '2027-01-08', '2027-01-09'].map((d) => noticeStatus(voucher, d)), ['upcoming', 'open', 'open', 'closed']);
  for (const d of ['2026-12-25', '2027-01-01', '2027-01-08', '2027-01-09', '2027-07-01']) {
    const open = catalog.notices.filter((n) => n.start <= d && d <= n.end).map((n) => n.id).sort();
    assert.deepEqual(findNotices(catalog.notices, {}, d).map((n) => n.id).sort(), open, d);
  }
  const fixed = ['smart-factory-2027', 'export-voucher-industry-2027', 'export-voucher-urgent-2027-1', 'process-automation-2027', 'robot-manufacturing-2027', 'policy-loan-2027', 'regional-growth-engine-2027', 'growth-innovation-2027'];
  assert.deepEqual(findNotices(catalog.notices.filter((n) => fixed.includes(n.id)), {}, '2027-01-05').map((n) => n.id), ['smart-factory-2027', 'export-voucher-industry-2027', 'export-voucher-urgent-2027-1', 'process-automation-2027', 'robot-manufacturing-2027', 'policy-loan-2027']);
});

test('the check date is never shown newer than it is', () => {
  assert.equal(checkedText([{ checkedOn: '2026-12-25' }, {}], '2026-11-23'), '2026.11.23 – 2026.12.25');
  assert.equal(checkedText([{}, {}], '2026-11-23'), '2026.11.23');
  assert.equal(checkedText([], '2026-11-23'), '');
});

test('the notice list page agrees with the catalog and corrects its own labels', () => {
  const items = [...page.matchAll(/<li class="notice" data-start="([\d-]+)" data-end="([\d-]+)">([\s\S]*?)<\/li>/g)];
  assert.equal(items.length, page.match(/<li class="notice"/g).length);
  const said = page.match(/원문 대조일 <time datetime="([\d-]+)">[\d-]+<\/time> · 새 공고 (\d+)건 \(이전 (\d+)건/);
  const checked = catalog.notices.filter((n) => n.checkedOn);
  assert.equal(Number(said[2]), checked.length); assert.equal(items.length, checked.length + Number(said[3]));
  assert.equal(said[1], checked.map((n) => n.checkedOn).sort().at(-1));
  assert.equal(new Set(catalog.notices.map((n) => n.id)).size, catalog.notices.length);
  for (const n of catalog.notices.filter((x) => x.checkedOn)) {
    const found = items.find(([, , , body]) => body.replaceAll('&amp;', '&').includes('>' + n.title + '</h2>'));
    assert.ok(found, n.id); assert.deepEqual([found[1], found[2]], [n.start, n.end]); assert.ok(found[3].replaceAll('&amp;', '&').includes(n.url));
  }
  assert.ok(!page.includes('원문 기간 내')); assert.ok(page.includes('id="notice-state-js"'));
});

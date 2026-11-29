// Cloudflare Web Analytics 수집 코드가 모든 공개 페이지에 정확히 한 번 있는지 (2026-11-29 대표 지시)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
function walk(d, out = []) { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p, out) : p.endsWith('.html') && out.push(p); } return out; }
test('every public page has the Cloudflare beacon exactly once', () => {
  const pages = walk('public');
  assert.ok(pages.length >= 20);
  for (const p of pages) {
    const s = readFileSync(p, 'utf8');
    assert.equal((s.match(/static\.cloudflareinsights\.com\/beacon\.min\.js/g) || []).length, 1, p);
    assert.ok(s.includes('"token":"be4b1d11fe204beb8a948ad7e5971ebf"'), p);
  }
});

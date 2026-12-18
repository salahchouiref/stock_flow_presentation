import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
const R = 'https://github.com/devopsappproject/StockFlow';
const shots = { 'gh-repo': R, 'gh-actions': R + '/actions', 'gh-pulls': R + '/pulls?q=is%3Apr+is%3Aclosed', 'gh-branches': R + '/branches/all' };
const b = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, locale: 'fr-FR' });
for (const [n, u] of Object.entries(shots)) {
  const p = await ctx.newPage();
  try { await p.goto(u, { waitUntil: 'networkidle', timeout: 45000 }); await p.waitForTimeout(1500);
    await p.screenshot({ path: fileURLToPath(new URL(`../public/shots/${n}.png`, import.meta.url)) }); console.log('ok', n);
  } catch (e) { console.log('FAIL', n, e.message.split('\n')[0]); }
  await p.close();
}
await b.close();

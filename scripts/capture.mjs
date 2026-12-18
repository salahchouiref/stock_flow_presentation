// Capture des écrans de la démonstration (Edge headless via playwright-core).
// Usage : node scripts/capture.mjs [nom...]   (sans argument : tout)
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';

const OUT = new URL('../public/shots/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const jacoco = new URL('../../StockFlow/target/site/jacoco/index.html', import.meta.url).href;

const G = 'http://localhost:3000/d/stockflow-application/?orgId=1&from=now-15m&to=now&kiosk';
const shots = {
  'k8s-workloads': { url: 'http://localhost:9091/#/workloads?namespace=stockflow', wait: 6000, skip: true },
  'k8s-hpa': { url: 'http://localhost:9091/#/horizontalpodautoscaler?namespace=stockflow', wait: 5000, skip: true },
  'k8s-pods': { url: 'http://localhost:9091/#/pod?namespace=stockflow', wait: 5000, skip: true },
  'grafana-dashboard': { url: G, wait: 9000, h: 1400 },
  'grafana-alerts': { url: 'http://localhost:3000/alerting/list?view=list', wait: 6000, login: true },
  'prom-targets': { url: 'http://localhost:9090/targets', wait: 4000 },
  'prom-rules': { url: 'http://localhost:9090/rules', wait: 4000 },
  'prom-alerts': { url: 'http://localhost:9090/alerts', wait: 4000 },
  'prom-graph-rps': { url: 'http://localhost:9090/graph?g0.expr=sum%20by%20(uri)%20(rate(http_server_requests_seconds_count%7Bjob%3D%22stockflow%22%7D%5B1m%5D))&g0.tab=0&g0.range_input=15m', wait: 5000 },
  'prom-graph-p95': { url: 'http://localhost:9090/graph?g0.expr=histogram_quantile(0.95%2C%20sum%20by%20(le)%20(rate(http_server_requests_seconds_bucket%7Bjob%3D%22stockflow%22%7D%5B1m%5D)))&g0.tab=0&g0.range_input=15m', wait: 5000 },
  'prom-graph-up': { url: 'http://localhost:9090/graph?g0.expr=up%7Bjob%3D%22stockflow%22%7D&g0.tab=0&g0.range_input=15m', wait: 5000 },
  'jacoco': { url: jacoco, wait: 1000 },
  'jacoco-service': { url: jacoco.replace('index.html', 'ma.isga.stockflow.service/index.html'), wait: 1000 },
  'app-local': { url: 'http://localhost:8085/login', wait: 2000 },
  'app-prod': { url: 'https://stockflow.prod.page/login', wait: 4000 },
};

const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'fr-FR' });
let grafanaLogged = false;
for (const [name, s] of Object.entries(shots)) {
  if (only.length && !only.includes(name)) continue;
  const page = await ctx.newPage();
  if (s.h) await page.setViewportSize({ width: 1600, height: s.h });
  try {
    if (s.login && !grafanaLogged) {
      await page.goto('http://localhost:3000/login');
      await page.fill('input[name="user"]', 'admin');
      await page.fill('input[name="password"]', 'admin');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(2500);
      const skip = page.getByText('Skip', { exact: true });
      if (await skip.count()) await skip.first().click();
      grafanaLogged = true;
    }
    await page.goto(s.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (s.skip) {
      await page.waitForTimeout(1500);
      const b = page.locator('button:has-text("Skip"), button:has-text("Ignorer")');
      if (await b.count()) { await b.first().click(); await page.waitForTimeout(800); await page.goto(s.url); }
    }
    await page.waitForTimeout(s.wait);
    await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, OUT)) });
    console.log('ok', name);
  } catch (e) {
    console.log('FAIL', name, e.message.split('\n')[0]);
  }
  await page.close();
}
await browser.close();

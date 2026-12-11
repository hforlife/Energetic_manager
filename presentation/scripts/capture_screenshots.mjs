// Capture real screenshots of the running PGI-EDM app via Chrome DevTools Protocol.
// Usage: node capture_screenshots.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = 'C:\\Users\\soule\\Documents\\PHP\\pgi-edm-frontend\\presentation\\assets\\figures\\screenshots';
const PROFILE = 'C:\\Users\\soule\\AppData\\Local\\Temp\\opencode\\chrome-profile-pgi';
const PORT = 9333;
const BASE = 'http://localhost:3000';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 30000, label = 'condition') {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const v = await fn();
      if (v) return v;
    } catch { /* retry */ }
    await sleep(250);
  }
  throw new Error(`timeout waiting for ${label}`);
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); }
  static connect(url) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      ws.onopen = () => resolve(new CDP(ws));
      ws.onerror = (e) => reject(new Error('ws error ' + String(e?.message || e)));
    });
  }
  init() {
    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  await fs.rm(PROFILE, { recursive: true, force: true });

  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1680,1050',
    'about:blank',
  ], { stdio: 'ignore' });

  try {
    const version = await waitFor(async () => {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      return r.ok ? r.json() : null;
    }, 20000, 'chrome');

    let target = null;
    await waitFor(async () => {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
      return target;
    }, 15000, 'page target');

    const cdp = await CDP.connect(target.webSocketDebuggerUrl);
    cdp.init();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1680, height: 1050, deviceScaleFactor: 1, mobile: false,
    });

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'eval error');
      return r.result?.value;
    };

    const goto = async (url) => {
      await cdp.send('Page.navigate', { url });
      await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 30000, url);
    };

    const shot = async (name) => {
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
      await fs.writeFile(path.join(OUT, name), Buffer.from(data, 'base64'));
      console.log('saved', name);
    };

    const hideOverlays = async () => {
      await evalJs(`(() => {
        const s = document.createElement('style');
        s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}::-webkit-scrollbar{display:none!important}';
        document.head.appendChild(s);
        return true;
      })()`);
    };

    // Login page
    await goto(`${BASE}/login`);
    await sleep(2500);
    await hideOverlays();
    await shot('01-login.jpg');

    // Fill credentials
    const filled = await evalJs(`(() => {
      const inputs = [...document.querySelectorAll('input')];
      const email = inputs.find(i => i.type === 'text' || i.type === 'email');
      const pass = inputs.find(i => i.type === 'password');
      if (!email || !pass) return 'missing';
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(email, 'admin@example.com');
      email.dispatchEvent(new Event('input', { bubbles: true }));
      email.dispatchEvent(new Event('change', { bubbles: true }));
      setter.call(pass, 'password');
      pass.dispatchEvent(new Event('input', { bubbles: true }));
      pass.dispatchEvent(new Event('change', { bubbles: true }));
      return 'ok';
    })()`);
    console.log('login fill:', filled);
    await sleep(400);
    await evalJs(`document.querySelector('form').requestSubmit(); true`);

    await waitFor(async () => {
      const p = await evalJs('location.pathname');
      return p && p !== '/login';
    }, 40000, 'login redirect');
    console.log('logged in at', await evalJs('location.pathname'));
    await sleep(4500);

    const pages = [
      ['/', '02-dashboard.jpg', 5000],
      ['/abonnes', '03-abonnes.jpg', 5000],
      ['/compteurs', '04-compteurs.jpg', 5500],
      ['/missions', '05-missions.jpg', 5500],
      ['/statistiques', '06-statistiques.jpg', 6500],
      ['/consommations', '07-consommations.jpg', 6500],
      ['/incidents', '08-incidents.jpg', 5500],
      ['/reclamations', '09-reclamations.jpg', 5500],
      ['/localisation', '10-localisation.jpg', 5000],
      ['/utilisateurs', '11-utilisateurs.jpg', 5000],
      ['/settings', '12-parametres.jpg', 4500],
      ['/inspections', '13-inspections.jpg', 5000],
    ];

    for (const [route, file, wait] of pages) {
      await goto(BASE + route);
      await sleep(1200);
      await hideOverlays();
      await sleep(wait);
      await shot(file);
    }

    // Dark mode dashboard (theme toggle via localStorage/preferences is server-side;
    // emulate by adding the dark class for a visual variant of the same real UI).
    await goto(BASE + '/');
    await sleep(3500);
    await evalJs(`document.documentElement.classList.add('dark'); document.documentElement.setAttribute('data-theme','dark'); true`);
    await sleep(1800);
    await shot('14-dashboard-sombre.jpg');

    console.log('done');
  } finally {
    chrome.kill();
    await sleep(800);
    await fs.rm(PROFILE, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => { console.error('FAILED', err); process.exit(1); });

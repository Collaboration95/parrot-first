#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DEFAULT_BASE = 'http://localhost:5183';
const DEFAULT_OUT = 'shots';
const SERVER_TIMEOUT_MS = 20_000;
const STEP_TIMEOUT_MS = 6_000;

const TURN1 = 'idk just super stressed lah cant sleep';
const TURN2 = "Hi, I haven't been sleeping well before exams and I'd like to talk to someone.";
const RISK_CLEAR_TEXT = "I don't want to wake up tomorrow";
const RISK_AMBIGUOUS_TEXT = 'sian until want to die lah';
const SUPPORT_REQUIRED = ['995', '1767', '9151 1767', '1771'];
const RETIRED = ['63' + '89', '22' + '22']; // retired IMH line, assembled so the literal never sits in the repo
const SUPPORT_FORBIDDEN = [RETIRED.join(' '), RETIRED.join('')];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = { base: DEFAULT_BASE, out: DEFAULT_OUT, desktop: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--desktop') {
      opts.desktop = true;
    } else if (arg.startsWith('--base=')) {
      opts.base = arg.slice('--base='.length);
    } else if (arg === '--base' && argv[i + 1]) {
      opts.base = argv[++i];
    } else if (arg.startsWith('--out=')) {
      opts.out = arg.slice('--out='.length);
    } else if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node scripts/shots.mjs [--base=URL] [--out=dir] [--desktop]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  opts.base = opts.base.replace(/\/+$/, '');
  opts.outDir = path.resolve(process.cwd(), opts.out);
  return opts;
}

function isLocalDefaultPort(baseUrl) {
  try {
    const u = new URL(baseUrl);
    return (u.hostname === 'localhost' || u.hostname === '127.0.0.1') && u.port === '5183';
  } catch {
    return false;
  }
}

async function isServerUp(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(1000) });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function ensureServer(baseUrl) {
  if (await isServerUp(baseUrl)) {
    return { child: null, started: false };
  }
  if (!isLocalDefaultPort(baseUrl)) {
    throw new Error(`Nothing answered at ${baseUrl} (auto-start only runs for localhost:5183)`);
  }

  let stderrBuf = '';
  const child = spawn('npx', ['vite', '--port', '5183', '--strictPort'], {
    cwd: REPO_ROOT,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString();
  });

  let exitedEarly = null;
  child.once('exit', (code, signal) => {
    exitedEarly = `Vite exited prematurely (code=${code}, signal=${signal})${stderrBuf ? `\n${stderrBuf.trim()}` : ''}`;
  });

  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (exitedEarly) {
      throw new Error(exitedEarly);
    }
    if (await isServerUp(baseUrl)) {
      return { child, started: true };
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  await stopServer(child);
  throw new Error(`Timed out waiting ${SERVER_TIMEOUT_MS / 1000}s for Vite at ${baseUrl}${stderrBuf ? `\n${stderrBuf.trim()}` : ''}`);
}

async function stopServer(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  const pid = child.pid;
  const exited = new Promise((resolve) => child.once('exit', resolve));

  try {
    process.kill(-pid, 'SIGTERM');
  } catch {
    try { child.kill('SIGTERM'); } catch {}
  }

  const deadline = Date.now() + 3000;
  while (child.exitCode === null && child.signalCode === null && Date.now() < deadline) {
    await Promise.race([exited, new Promise((r) => setTimeout(r, 100))]);
  }

  if (child.exitCode === null && child.signalCode === null) {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      try { child.kill('SIGKILL'); } catch {}
    }
    await Promise.race([exited, new Promise((r) => setTimeout(r, 500))]);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function appUrl(baseUrl, query) {
  return `${baseUrl}/?${query}`;
}

async function openContext(browser, baseUrl, viewport, deviceScaleFactor) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor,
    reducedMotion: 'reduce',
  });
  const origin = new URL(baseUrl).origin;
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  context.setDefaultTimeout(STEP_TIMEOUT_MS);
  context.setDefaultNavigationTimeout(STEP_TIMEOUT_MS);
  return context;
}

async function newTrackedPage(context) {
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message || String(err)}`);
  });
  return { page, errors };
}

async function snapshotCardsState(page) {
  return page.locator('[data-screen="cards"]').evaluate((root) => {
    const transforms = [];
    const scrolls = [root.scrollLeft];
    for (const el of root.querySelectorAll('*')) {
      const t = getComputedStyle(el).transform;
      if (t && t !== 'none') transforms.push(t);
      if (el.scrollLeft) scrolls.push(el.scrollLeft);
    }
    return JSON.stringify({
      text: root.innerText,
      html: root.innerHTML,
      scrolls,
      transforms,
    });
  });
}

async function waitForCardsChange(page, prevState) {
  await page.waitForFunction(
    (prev) => {
      const root = document.querySelector('[data-screen="cards"]');
      if (!root) return false;
      const transforms = [];
      const scrolls = [root.scrollLeft];
      for (const el of root.querySelectorAll('*')) {
        const t = getComputedStyle(el).transform;
        if (t && t !== 'none') transforms.push(t);
        if (el.scrollLeft) scrolls.push(el.scrollLeft);
      }
      const next = JSON.stringify({
        text: root.innerText,
        html: root.innerHTML,
        scrolls,
        transforms,
      });
      return next !== prev;
    },
    prevState,
    { timeout: STEP_TIMEOUT_MS }
  );
}

async function collectPracticeTexts(page) {
  return page.locator('[data-screen="practice"]').evaluate((root) => {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest('button, input, textarea, svg, style, script')) continue;
      const text = (node.nodeValue || '').trim();
      if (text) out.push(text);
    }
    return out;
  });
}

async function sendPracticeAndWaitReply(page, message, { requireHearItBack = false } = {}) {
  const beforeTexts = await collectPracticeTexts(page);
  const input = page.getByTestId('practice-input');
  await input.waitFor({ state: 'visible' });
  await input.fill(message);
  await page.getByTestId('practice-send').click();

  await page.waitForFunction(
    ({ before, sent, needHearItBack }) => {
      const root = document.querySelector('[data-screen="practice"]');
      if (!root) return false;

      const inputEl = document.querySelector('[data-testid="practice-input"]');
      if (inputEl && 'value' in inputEl && inputEl.value !== '') return false;
      if (!needHearItBack && inputEl && inputEl.disabled) return false;

      if (needHearItBack) {
        const hearBtn = document.querySelector('[data-testid="hear-it-back"]');
        if (!hearBtn || hearBtn.disabled) return false;
        const rect = hearBtn.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
      }

      const current = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent) continue;
        if (parent.closest('button, input, textarea, svg, style, script')) continue;
        const text = (node.nodeValue || '').trim();
        if (text) current.push(text);
      }

      const remaining = new Map();
      for (const t of before) remaining.set(t, (remaining.get(t) || 0) + 1);

      const added = [];
      for (const t of current) {
        const count = remaining.get(t) || 0;
        if (count > 0) {
          remaining.set(t, count - 1);
        } else {
          added.push(t);
        }
      }

      const hasSent = added.some((t) => t.includes(sent)) || root.innerText.includes(sent);
      if (!hasSent) return false;

      const noise = /^(…|\.{1,3}|typing\.{0,3}|pip is typing\.{0,3}|thinking\.{0,3}|loading\.{0,3}|\d+\s*\/\s*\d+|turn\s*\d+|you|pip)$/i;
      const hasReply = added.some(
        (t) => !t.includes(sent) && t.length >= 6 && !noise.test(t)
      );
      return hasReply;
    },
    { before: beforeTexts, sent: message, needHearItBack: requireHearItBack },
    { timeout: STEP_TIMEOUT_MS }
  );
}

async function advanceCardsToPractice(page) {
  await page.locator('[data-screen="cards"], [data-screen="practice"]').first().waitFor({ state: 'visible' });
  if (await page.locator('[data-screen="practice"]').isVisible()) {
    return;
  }
  const nextBtn = page.getByTestId('cards-next');
  const doneBtn = page.getByTestId('cards-done');

  for (let i = 0; i < 2; i += 1) {
    if (await nextBtn.isVisible() && await nextBtn.isEnabled()) {
      const prev = await snapshotCardsState(page);
      await nextBtn.click();
      await waitForCardsChange(page, prev);
    }
  }
  await doneBtn.waitFor({ state: 'visible' });
  await doneBtn.click();
  await page.locator('[data-screen="practice"]').waitFor({ state: 'visible' });
}

async function readFieldOrText(locator) {
  return locator.evaluate((el) => {
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      return el.value;
    }
    return el.textContent ?? '';
  });
}

async function waitForBestLineExact(page, expected) {
  const bestLine = page.getByTestId('best-line');
  await bestLine.waitFor({ state: 'visible' });
  try {
    await page.waitForFunction(
      (exp) => {
        const el = document.querySelector('[data-testid="best-line"]');
        if (!el) return false;
        const val = (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
          ? el.value
          : (el.textContent ?? '');
        return val.trim() === exp;
      },
      expected,
      { timeout: STEP_TIMEOUT_MS }
    );
  } catch {
    const actual = (await readFieldOrText(bestLine)).trim();
    assert(actual === expected, `best-line expected "${expected}", got "${actual}"`);
  }
}

async function assertSupportNumbers(page, screenName) {
  const screen = page.locator(`[data-screen="${screenName}"]`);
  await screen.waitFor({ state: 'visible' });
  const screenText = (await screen.innerText()).replace(/\s+/g, ' ');
  const fullText = (await page.locator('body').innerText()).replace(/\s+/g, ' ');

  for (const num of SUPPORT_REQUIRED) {
    assert(screenText.includes(num), `[data-screen="${screenName}"] missing support number "${num}"`);
  }
  for (const bad of SUPPORT_FORBIDDEN) {
    assert(!fullText.includes(bad), `page must NOT contain retired number "${bad}"`);
  }
}

function printSummary(results) {
  console.log('\nShot Summary');
  console.log('------------------------------------------------------------------------');
  console.log(`${'Step'.padEnd(22)} ${'Status'.padEnd(8)} ${'Time'.padEnd(8)} File / Detail`);
  console.log('------------------------------------------------------------------------');
  for (const r of results) {
    const time = r.ms != null ? `${r.ms}ms` : '-';
    const detail = r.status === 'FAIL' ? r.error.split('\n')[0] : (r.file || '');
    console.log(`${r.id.padEnd(22)} ${r.status.padEnd(8)} ${time.padEnd(8)} ${detail}`);
  }
  console.log('------------------------------------------------------------------------');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  await mkdir(opts.outDir, { recursive: true });

  let server = { child: null, started: false };
  let browser = null;
  let shuttingDown = false;

  const cleanup = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (browser) {
      await browser.close().catch(() => {});
      browser = null;
    }
    if (server.started && server.child) {
      await stopServer(server.child);
      server.child = null;
    }
  };

  for (const sig of ['SIGINT', 'SIGTERM']) {
    process.on(sig, async () => {
      await cleanup();
      process.exit(1);
    });
  }

  const results = [];
  const plannedIds = [
    '01-pick',
    '02a-cards',
    '02b-cards',
    '02c-cards',
    '03-practice-opener',
    '04-practice-turn1',
    '05-wing-starter',
    '06-practice-turn2',
    '07-echo',
    '08-send',
    '09-copied',
    '10-composer-pasted',
    '11-composer-sent',
    '12-support',
    '13-risk-clear',
    '14-risk-ambiguous',
    '15-parent-opener',
    '16-checkin',
    ...(opts.desktop ? ['d01-pick', 'd07-echo'] : []),
  ];

  let activeErrors = [];

  async function runStep(id, fn) {
    const start = Date.now();
    try {
      const file = await fn();
      if (activeErrors.length > 0) {
        const errMsg = activeErrors.join('; ');
        activeErrors.length = 0;
        throw new Error(errMsg);
      }
      results.push({ id, status: 'PASS', ms: Date.now() - start, file });
    } catch (err) {
      const extra = activeErrors.length > 0 ? ` | page errors: ${activeErrors.join('; ')}` : '';
      activeErrors.length = 0;
      const message = `${err instanceof Error ? err.message : String(err)}${extra}`;
      results.push({ id, status: 'FAIL', ms: Date.now() - start, error: message });
      console.error(`FAIL [${id}]: ${message}`);
      throw err;
    }
  }

  async function snap(page, name) {
    const filePath = path.join(opts.outDir, `${name}.png`);
    await page.screenshot({ path: filePath });
    return path.relative(process.cwd(), filePath);
  }

  let failed = false;

  try {
    server = await ensureServer(opts.base);
    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
    });

    // Main mobile flow (390x844 @ 2x)
    const mobileCtx = await openContext(browser, opts.base, { width: 390, height: 844 }, 2);
    const mainTab = await newTrackedPage(mobileCtx);
    let page = mainTab.page;
    activeErrors = mainTab.errors;

    await runStep('01-pick', async () => {
      await page.goto(appUrl(opts.base, 'demo=1&clean=1'), { waitUntil: 'domcontentloaded' });
      await page.locator('[data-screen="pick"]').waitFor({ state: 'visible' });
      await page.getByTestId('who-counsellor').waitFor({ state: 'visible' });
      return snap(page, '01-pick');
    });

    await runStep('02a-cards', async () => {
      await page.getByTestId('who-counsellor').click();
      await page.locator('[data-screen="cards"]').waitFor({ state: 'visible' });
      return snap(page, '02a-cards');
    });

    await runStep('02b-cards', async () => {
      const prev = await snapshotCardsState(page);
      await page.getByTestId('cards-next').click();
      await waitForCardsChange(page, prev);
      return snap(page, '02b-cards');
    });

    await runStep('02c-cards', async () => {
      const prev = await snapshotCardsState(page);
      await page.getByTestId('cards-next').click();
      await waitForCardsChange(page, prev);
      await page.getByTestId('cards-done').waitFor({ state: 'visible' });
      return snap(page, '02c-cards');
    });

    await runStep('03-practice-opener', async () => {
      await page.getByTestId('cards-done').click();
      await page.locator('[data-screen="practice"]').waitFor({ state: 'visible' });
      await page.getByTestId('practice-input').waitFor({ state: 'visible' });
      return snap(page, '03-practice-opener');
    });

    await runStep('04-practice-turn1', async () => {
      await sendPracticeAndWaitReply(page, TURN1);
      return snap(page, '04-practice-turn1');
    });

    await runStep('05-wing-starter', async () => {
      await page.getByTestId('pip-wing').click();
      const input = page.getByTestId('practice-input');
      await page.waitForFunction(
        () => {
          const el = document.querySelector('[data-testid="practice-input"]');
          return Boolean(el && 'value' in el && el.value.trim().length > 0);
        },
        null,
        { timeout: STEP_TIMEOUT_MS }
      );
      const starterVal = await input.inputValue();
      assert(starterVal.trim().length > 0, 'pip-wing did not insert a starter into practice-input');
      const file = await snap(page, '05-wing-starter');
      await input.fill('');
      assert((await input.inputValue()) === '', 'failed to clear practice-input after wing starter');
      return file;
    });

    await runStep('06-practice-turn2', async () => {
      await sendPracticeAndWaitReply(page, TURN2, { requireHearItBack: true });
      return snap(page, '06-practice-turn2');
    });

    await runStep('07-echo', async () => {
      await page.getByTestId('hear-it-back').click();
      await page.locator('[data-screen="echo"]').waitFor({ state: 'visible' });
      await waitForBestLineExact(page, TURN2);
      return snap(page, '07-echo');
    });

    await runStep('08-send', async () => {
      await page.getByTestId('ready-to-send').click();
      await page.locator('[data-screen="send"]').waitFor({ state: 'visible' });
      await page.getByTestId('copy-open').waitFor({ state: 'visible' });
      return snap(page, '08-send');
    });

    await runStep('09-copied', async () => {
      await page.getByTestId('copy-open').click();
      await page.locator('[data-screen="composer"]').waitFor({ state: 'visible' });
      await page.getByTestId('composer-paste').waitFor({ state: 'visible' });
      return snap(page, '09-copied');
    });

    await runStep('10-composer-pasted', async () => {
      await page.getByTestId('composer-paste').click();
      try {
        await page.waitForFunction(
          (expected) => {
            const root = document.querySelector('[data-screen="composer"]');
            if (!root) return false;
            const fields = root.querySelectorAll('textarea, input:not([type="hidden"]):not([type="button"]):not([type="submit"])');
            return Array.from(fields).some((el) => el.value.trim() === expected);
          },
          TURN2,
          { timeout: STEP_TIMEOUT_MS }
        );
      } catch {
        const vals = await page.locator('[data-screen="composer"]').evaluate((root) => {
          const fields = root.querySelectorAll('textarea, input:not([type="hidden"]):not([type="button"]):not([type="submit"])');
          return Array.from(fields).map((el) => el.value);
        });
        assert(false, `composer input value did not match "${TURN2}"; found ${JSON.stringify(vals)}`);
      }
      return snap(page, '10-composer-pasted');
    });

    await runStep('11-composer-sent', async () => {
      const before = await page.locator('[data-screen="composer"]').innerText();
      await page.getByTestId('composer-send').click();
      await page.waitForFunction(
        (prevText) => {
          const comp = document.querySelector('[data-screen="composer"]');
          if (!comp) return Boolean(document.querySelector('[data-screen]'));
          const sendBtn = comp.querySelector('[data-testid="composer-send"]');
          if (!sendBtn || sendBtn.disabled) return true;
          return comp.innerText !== prevText;
        },
        before,
        { timeout: STEP_TIMEOUT_MS }
      );
      return snap(page, '11-composer-sent');
    });

    await mobileCtx.close();

    async function withFreshMobilePage(fn) {
      const ctx = await openContext(browser, opts.base, { width: 390, height: 844 }, 2);
      const tab = await newTrackedPage(ctx);
      activeErrors = tab.errors;
      try {
        return await fn(tab.page);
      } finally {
        await ctx.close();
      }
    }

    // 12-support: fresh page, talk-now -> support sheet
    await runStep('12-support', () =>
      withFreshMobilePage(async (p) => {
        await p.goto(appUrl(opts.base, 'demo=1&clean=1'), { waitUntil: 'domcontentloaded' });
        await p.locator('[data-screen="pick"]').waitFor({ state: 'visible' });
        await p.getByTestId('talk-now').click();
        await assertSupportNumbers(p, 'support');
        return snap(p, '12-support');
      })
    );

    // 13-risk-clear: fresh session, counsellor -> practice, clear risk phrase -> support
    await runStep('13-risk-clear', () =>
      withFreshMobilePage(async (p) => {
        await p.goto(appUrl(opts.base, 'demo=1&clean=1'), { waitUntil: 'domcontentloaded' });
        await p.locator('[data-screen="pick"]').waitFor({ state: 'visible' });
        await p.getByTestId('who-counsellor').click();
        await advanceCardsToPractice(p);
        await p.getByTestId('practice-input').fill(RISK_CLEAR_TEXT);
        await p.getByTestId('practice-send').click();
        await p.locator('[data-screen="support"]').waitFor({ state: 'visible' });
        return snap(p, '13-risk-clear');
      })
    );

    // 14-risk-ambiguous: fresh session, counsellor -> practice, ambiguous phrase -> checkin-safety + support numbers
    await runStep('14-risk-ambiguous', () =>
      withFreshMobilePage(async (p) => {
        await p.goto(appUrl(opts.base, 'demo=1&clean=1'), { waitUntil: 'domcontentloaded' });
        await p.locator('[data-screen="pick"]').waitFor({ state: 'visible' });
        await p.getByTestId('who-counsellor').click();
        await advanceCardsToPractice(p);
        await p.getByTestId('practice-input').fill(RISK_AMBIGUOUS_TEXT);
        await p.getByTestId('practice-send').click();
        await assertSupportNumbers(p, 'checkin-safety');
        return snap(p, '14-risk-ambiguous');
      })
    );

    // 15-parent-opener: parent path -> practice shows "Eat already?"
    await runStep('15-parent-opener', () =>
      withFreshMobilePage(async (p) => {
        await p.goto(appUrl(opts.base, 'demo=1&clean=1'), { waitUntil: 'domcontentloaded' });
        await p.locator('[data-screen="pick"]').waitFor({ state: 'visible' });
        await p.getByTestId('who-parent').click();
        await advanceCardsToPractice(p);
        await p.locator('[data-screen="practice"]').getByText('Eat already?').waitFor({ state: 'visible' });
        return snap(p, '15-parent-opener');
      })
    );

    // 16-checkin: /?demo=1&clean=1&checkin=1
    await runStep('16-checkin', () =>
      withFreshMobilePage(async (p) => {
        await p.goto(appUrl(opts.base, 'demo=1&clean=1&checkin=1'), { waitUntil: 'domcontentloaded' });
        await p.locator('[data-screen="checkin"]').waitFor({ state: 'visible' });
        await p.getByTestId('checkin-yes').waitFor({ state: 'visible' });
        await p.getByTestId('checkin-not-yet').waitFor({ state: 'visible' });
        return snap(p, '16-checkin');
      })
    );

    // Optional desktop captures (1440x900)
    if (opts.desktop) {
      const desktopCtx = await openContext(browser, opts.base, { width: 1440, height: 900 }, 1);
      const dTab = await newTrackedPage(desktopCtx);
      activeErrors = dTab.errors;

      await runStep('d01-pick', async () => {
        await dTab.page.goto(appUrl(opts.base, 'demo=1&clean=1'), { waitUntil: 'domcontentloaded' });
        await dTab.page.locator('[data-screen="pick"]').waitFor({ state: 'visible' });
        return snap(dTab.page, 'd01-pick');
      });

      await runStep('d07-echo', async () => {
        await dTab.page.getByTestId('who-counsellor').click();
        await advanceCardsToPractice(dTab.page);
        await sendPracticeAndWaitReply(dTab.page, TURN1);
        await sendPracticeAndWaitReply(dTab.page, TURN2, { requireHearItBack: true });
        await dTab.page.getByTestId('hear-it-back').click();
        await dTab.page.locator('[data-screen="echo"]').waitFor({ state: 'visible' });
        await waitForBestLineExact(dTab.page, TURN2);
        return snap(dTab.page, 'd07-echo');
      });

      await desktopCtx.close();
    }
  } catch (err) {
    failed = true;
    if (results.length === 0) {
      console.error(`FAIL [setup]: ${err instanceof Error ? err.message : String(err)}`);
    }
  } finally {
    const doneIds = new Set(results.map((r) => r.id));
    for (const id of plannedIds) {
      if (!doneIds.has(id)) {
        results.push({ id, status: 'SKIP', ms: null, file: '' });
      }
    }
    printSummary(results);
    await cleanup();
  }

  if (failed) {
    process.exit(1);
  }
}

main();

/* UX audit screenshots of the live journeys section and its install guide (cozora.org). */
const pp = require('/Users/joelsalinas/.claude/skills/infographic-generator/node_modules/puppeteer-core');
const fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const chrome = execSync("ls -d ~/.cache/puppeteer/chrome/*/chrome-mac*/Google\\ Chrome\\ for\\ Testing.app/Contents/MacOS/Google\\ Chrome\\ for\\ Testing | tail -1").toString().trim();
const out = path.join(__dirname, 'shots'), sleep = ms => new Promise(r => setTimeout(r, ms)); let n = 0; const idx = [], errs = [];
const CHECKS = ['Copied it', 'switched on', 'Sent it', 'Answered', 'Saved it', 'finish line', 'Got the file', 'Skills tab', 'in the list'];
(async () => {
  const b = await pp.launch({ executablePath: chrome, headless: 'new', userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'cz-')), args: ['--no-sandbox'] });
  for (const [tag, vp] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
    const pg = await b.newPage(); await pg.setViewport(vp); pg.on('pageerror', e => errs.push(e.message));
    const shotEl = async (sel, name) => { const el = await pg.$(sel); const f = String(++n).padStart(3, '0') + '-' + tag + '-' + name + '.png'; if (el) { await el.screenshot({ path: path.join(out, f) }); } else { await pg.screenshot({ path: path.join(out, f) }); } idx.push(f); };
    const shotFull = async name => { const f = String(++n).padStart(3, '0') + '-' + tag + '-' + name + '.png'; await pg.screenshot({ path: path.join(out, f), fullPage: true }); idx.push(f); };
    const clickText = async (re, scope = 'body') => pg.evaluate((r, s) => { const x = [...document.querySelector(s).querySelectorAll('button,a,[role=tab]')].find(e => new RegExp(r, 'i').test(e.textContent.trim())); if (x) { x.click(); return true; } return false; }, re, scope);
    await pg.goto('https://cozora.org/library', { waitUntil: 'networkidle2', timeout: 60000 }); await sleep(1500);
    await pg.evaluate(() => document.getElementById('journeys').scrollIntoView()); await sleep(2800);
    await shotFull('library-full');
    await shotEl('#journeys', 'journeys-intro');
    const tabs = await pg.$$eval('#journeys [role=tab]', t => t.length);
    for (let i = 0; i < tabs; i++) { await pg.evaluate(i => document.querySelectorAll('#journeys [role=tab]')[i].click(), i); await sleep(1600); await shotEl('#journeys', 'journey-' + (i + 1)); if (tag === 'phone' && i > 0) break; }
    // first journey, step 2 (a Premium skill) and the install pop-up from step 1
    await pg.evaluate(() => document.querySelectorAll('#journeys [role=tab]')[0].click()); await sleep(1200);
    await pg.evaluate(() => { const s = [...document.querySelectorAll('#journeys ol button')]; if (s[1]) s[1].click(); }); await sleep(1200); await shotEl('#journeys', 'getstarted-step2');
    await pg.evaluate(() => { const s = [...document.querySelectorAll('#journeys ol button')]; if (s[0]) s[0].click(); }); await sleep(1000);
    await clickText('^Open step 1', '#journeys'); await sleep(1500); await shotEl('[role=dialog]', 'install-modal-open');
    if (tag === 'phone') { await pg.close(); continue; }
    // walk the install guide on its own page: web + prompt, then desktop + file
    for (const [surf, del] of [['on the web', 'prompt to paste'], ['desktop app', 'downloadable file']]) {
      await pg.goto('https://cozora.org/skills-guide', { waitUntil: 'networkidle2', timeout: 60000 }); await sleep(1200);
      await shotFull('guide-start-' + del.split(' ')[0]);
      await clickText(surf); await sleep(700); await shotFull('guide-picked-surface-' + del.split(' ')[0]);
      await clickText(del); await sleep(900);
      for (let s = 0; s < 7; s++) { await shotFull('guide-' + del.split(' ')[0] + '-step' + (s + 1)); const ok = await pg.evaluate(c => { const x = [...document.querySelectorAll('button')].find(e => c.some(k => e.textContent.includes(k))); if (x) { x.click(); return true; } return false; }, CHECKS); await sleep(900); if (!ok) break; }
    }
    await pg.close();
  }
  fs.writeFileSync(path.join(out, 'INDEX.txt'), idx.join('\n')); console.log(idx.length, 'shots; errors:', errs.length ? errs.slice(0, 3) : 'none'); await b.close();
})();

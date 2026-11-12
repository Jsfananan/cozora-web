/* Checks the journeys + install guide fixes against a local dev server (default http://localhost:3123). */
const pp = require('/Users/joelsalinas/.claude/skills/infographic-generator/node_modules/puppeteer-core');
const fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const chrome = execSync("ls -d ~/.cache/puppeteer/chrome/*/chrome-mac*/Google\\ Chrome\\ for\\ Testing.app/Contents/MacOS/Google\\ Chrome\\ for\\ Testing | tail -1").toString().trim();
const BASE = process.env.BASE || 'http://localhost:3123';
const out = path.join(__dirname, 'shots-after'), sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [], errs = []; let n = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails.push(msg); };
(async () => {
  const b = await pp.launch({ executablePath: chrome, headless: 'new', userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'czv-')), args: ['--no-sandbox'] });
  for (const [tag, vp] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
    const ctx = await b.createBrowserContext(); const pg = await ctx.newPage(); await pg.setViewport(vp); pg.on('pageerror', e => errs.push(e.message));
    const shot = async (name, sel) => { const f = String(++n).padStart(2, '0') + '-' + tag + '-' + name + '.png'; const el = sel && await pg.$(sel); if (el) await el.screenshot({ path: path.join(out, f) }); else await pg.screenshot({ path: path.join(out, f), fullPage: !sel }); };
    const click = (re, scope = 'body') => pg.evaluate((r, s) => { const x = [...document.querySelector(s).querySelectorAll('button,a')].find(e => new RegExp(r, 'i').test(e.textContent.trim())); if (x) { x.click(); return true; } return false; }, re, scope);
    const text = sel => pg.evaluate(s => document.querySelector(s)?.innerText || '', sel);
    const T = s => tag + ': ' + s;

    // 1. Plain visit: welcome pop-up still greets a first-timer
    await pg.goto(BASE + '/library', { waitUntil: 'networkidle2', timeout: 90000 }); await sleep(1500);
    ok(/Welcome!/.test(await text('body')), T('welcome pop-up shows on a plain first visit'));

    // 2. Deep link to a journey: no welcome pop-up on top of it
    const p2 = await ctx.newPage(); await p2.setViewport(vp); await p2.goto(BASE + '/library#journey-get-started', { waitUntil: 'networkidle2' }); await sleep(1800);
    ok(!/Welcome!/.test(await p2.evaluate(() => document.body.innerText)), T('no welcome pop-up when arriving on #journey-get-started'));
    await p2.close();
    await pg.evaluate(() => sessionStorage.setItem('cz-welcome-seen', '1')); await pg.goto('about:blank');
    await pg.goto(BASE + '/library#journey-get-started', { waitUntil: 'networkidle2' }); await sleep(2500);

    // 3. "I've done this" waits for "Open step"
    const markBtn = () => pg.evaluate(() => [...document.querySelectorAll('#journeys button')].find(e => /I've done this|Done/.test(e.textContent) && e.offsetParent)?.getAttribute('aria-disabled'));
    ok(await markBtn() === 'true', T("I've done this is disabled before the step is opened"));
    await click("^I've done this", '#journeys'); await sleep(400);
    ok(!JSON.stringify(await pg.evaluate(() => localStorage.getItem('cz-journeys-v2'))).includes('install-a-skill'), T('clicking it early marks nothing'));
    await shot('step1-card', '#journeys');

    // 4. Open step 1 -> guide names the skill, no forks, no fake button, no "/"
    await click('^Open step 1', '#journeys'); await sleep(1500);
    const d1 = await text('[role=dialog]');
    ok(/Anti-Sycophancy/.test(d1), T('guide step 1 names The Anti-Sycophancy'));
    ok(!/How did your skill arrive|where do you use Claude/i.test(d1), T('guide skips the web/desktop and file/prompt questions'));
    const link = await pg.evaluate(() => [...document.querySelectorAll('[role=dialog] a')].find(a => /Open .*Anti-Sycophancy/.test(a.textContent))?.href);
    ok(/cozora\.substack\.com\/p\//.test(link || ''), T('guide step 1 has an Open-the-post button: ' + link));
    ok(!/Copy prompt/.test(d1), T('no mock "Copy prompt" button'));
    ok(/Stuck\?/.test(d1), T('step has a Stuck? help line'));
    await shot('guide-step1', '[role=dialog]');
    let all = d1;
    for (let i = 0; i < 8; i++) { const c = await click('(next|finish)$', '[role=dialog]'); await sleep(700); all += '\n' + await text('[role=dialog]'); if (!c) break; if (i === 3) await shot('guide-save-step', '[role=dialog]'); }
    ok(!/Type “\/”|Type "\/"/.test(all), T('no "/" picker instruction anywhere in the guide'));
    ok(!/—/.test(all), T('no em dashes in the guide copy'));
    ok(/Use my Anti-Sycophancy skill/.test(all), T('test step asks for the skill by name'));
    ok(/Back to my journey: next step/.test(all), T('finish screen leads back to the journey'));
    await shot('guide-finish', '[role=dialog]');

    // 5. Finishing marks steps done and moves the journey on
    await click('^Back to my journey', '[role=dialog]'); await sleep(1500);
    const prog = JSON.parse(await pg.evaluate(() => localStorage.getItem('cz-journeys-v2')) || '{}')['get-started'] || [];
    ok(prog.includes('install-a-skill') && prog.includes('cozora-skills-the-anti-sycophancy'), T('finishing marks install + Anti-Sycophancy done: ' + prog.join(',')));
    ok(!(await pg.$('[role=dialog]')), T('pop-up closed'));
    const card = await text('#journeys');
    ok(/Step 3 of 3/i.test(card), T('journey lands on step 3'));
    ok(/How to do this step/.test(card) && /Walk me through it/.test(card), T('Premium step shows how-to and Walk me through it'));
    const join = await pg.evaluate(() => [...document.querySelectorAll('#journeys a')].find(a => /Join Cozora/.test(a.textContent))?.href);
    ok(join === 'https://cozora.substack.com/subscribe', T('Join Cozora link on Premium step'));
    ok(/Continue: step 3/.test(card), T('button reads "Continue: step 3"'));
    await shot('after-finish', '#journeys');

    // 6. Walk me through it on a Premium step names that step's skill
    await click('^Walk me through it', '#journeys'); await sleep(1200);
    ok(/Fable/.test(await text('[role=dialog]')), T('Walk me through it names the Fable skill'));
    await pg.keyboard.press('Escape'); await sleep(500);

    // 7. Done · undo label
    await click('^Open step 3|^Continue: step 3', '#journeys'); await sleep(800);
    const pages = await b.pages(); for (const p of pages) if (p !== pg && /substack/.test(p.url())) await p.close();
    await click("^I've done this", '#journeys'); await sleep(1500);
    ok(/Badge earned/.test(await text('#journeys')), T('ticking the last step finishes the journey'));

    // 8. Standalone guide after finishing: starts at step 1, not "Your skill is live"
    await pg.goto(BASE + '/skills-guide', { waitUntil: 'networkidle2' }); await sleep(1500);
    const g = await text('body');
    ok(!/Your skill is live/.test(g), T('reopening /skills-guide does not land on the finish screen'));
    await shot('skills-guide-reopen');
    await pg.evaluate(() => localStorage.clear()); await pg.goto(BASE + '/skills-guide', { waitUntil: 'networkidle2' }); await sleep(1200);
    ok(/where do you use Claude/i.test(await text('body')), T('standalone guide still asks web/desktop for Substack arrivals'));

    // 9. Phone: tab strip + button fit
    if (tag === 'phone') {
      await pg.goto(BASE + '/library#journey-substack-creators', { waitUntil: 'networkidle2' }); await sleep(2500);
      await shot('phone-journey', '#journeys');
    }
    await ctx.close();
  }
  console.log('\n' + (fails.length ? fails.length + ' FAILED' : 'ALL PASS') + '; page errors: ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();

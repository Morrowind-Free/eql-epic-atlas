// Standalone Chromium regression suite. Defaults to the offline file.
// Pass the published Atlas URL to repeat the checks in an isolated browser.
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const { createRequire } = require('node:module');
const { chromium } = createRequire(require.resolve('../tools/package.json'))('playwright');
const url = process.argv[2] || pathToFileURL(require.resolve('../index.html')).href;
const key = 'eql-epic-atlas-v1';

async function run(browser) {
  const context = await browser.newContext({ locale: 'en-US', viewport: { width: 1440, height: 900 } });
  context.setDefaultNavigationTimeout(90000);
  const errors = [];
  context.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message)));
  context.on('response', (r) => { if (r.status() >= 400) errors.push(r.url() + ' ' + r.status()); });
  const page = await context.newPage();
  const act = (name) => page.locator('[data-act="' + name + '"]:visible').first().click();
  const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const stepIds = () => page.locator('article').evaluateAll(nodes => nodes.map(n => n.dataset.id));
  const modal = page.locator('#modal[open]');
  const download = async action => {
    const pending = page.waitForEvent('download');
    await act(action);
    return readFile(await (await pending).path(), 'utf8');
  };
  const upload = async (...texts) => {
    await act('import');
    await page.setInputFiles('#files', texts.map((s, i) => ({
      name: i + (s.startsWith('{') ? '.json' : '.txt'), mimeType: 'text/plain', buffer: Buffer.from(s),
    })));
    await modal.locator('[data-act="choose"]').waitFor({ state: 'detached' });
  };

  await page.goto(url);
  assert.match(await page.innerText('#mast'), /0 \/ 370/);
  assert.equal(await page.locator('#roster .classrow').count(), 16);
  assert.equal(await page.locator('canvas').isVisible(), true);
  // Render each zone from the actual map bundle, including its navigation controls.
  const maps = await page.evaluate(() => {
    const first = document.querySelector('article').dataset.id;
    const blank = [];
    for (const z of Object.keys(ZONES)) {
      selectStep(QUESTS.find(t => t.z === z && !anywhere(t)).id);
      const canvas = document.querySelector('#atlas canvas');
      if (!canvas || !canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(Boolean))
        blank.push(z);
      for (const button of document.querySelectorAll(
        '#atlas [data-act^="point:"], #atlas [data-act^="port:"], #atlas [data-act^="exit:"]',
      )) button.click();
    }
    selectStep(first);
    return { count: Object.keys(ZONES).length, blank };
  });
  assert(maps.count >= 81);
  assert.deepEqual(maps.blank, []);
  const initial = await stepIds();
  assert.equal(initial.length, 30);
  await act('mark:' + initial[0]);
  const itinerary = (await saved()).itinerary;
  assert.deepEqual(itinerary.ids.slice(0, 29), initial.slice(1));
  await page.reload();
  assert.deepEqual(await stepIds(), itinerary.ids.slice(0, 30));
  await act('mark:' + itinerary.ids[0]);
  // Dismissing an empty import or unchanged checklists must preserve position,
  // filters and the undo entry for the last real change.
  const afterMark = await saved();
  await page.fill('#search', 'W1');
  await upload('Location\tName\tID\tCount\nBank\tUnknown\t1\t1');
  await act('apply');
  await act('manage');
  await act('classesSave');
  assert.equal(await page.inputValue('#search'), 'W1');
  assert.deepEqual(await saved(), afterMark);
  await page.fill('#search', '');
  await act('undo');
  assert.deepEqual((await saved()).itinerary, itinerary);
  await act('loadTime');
  await page.fill('#loadSeconds', '301');
  await act('loadApply');
  assert(await modal.isVisible());
  await page.fill('#loadSeconds', '0');
  await act('loadApply');
  assert.equal((await saved()).loadSeconds, 0);
  await act('mode:items');
  await page.fill('#search', 'AH');
  assert((await stepIds()).length);
  assert.equal(await page.locator('article:not(:has(.auction))').count(), 0);
  await act('mode:route');
  await act('tour');
  await modal.locator('[data-act^="stop:"]').last().click();
  assert((await stepIds()).length > 30);
  assert.equal(await page.locator('article.focused').count(), 1);
  await act('manage');
  await modal.locator('input[value="WAR"]').check();
  await act('classesSave');
  assert.equal(await page.locator('article.focused').count(), 1);
  await act('undo');
  await act('solo:ROG');
  await page.selectOption('#status', 'all');
  const item = (step, id) => page.locator('#step-' + step + ' .item [data-act="mark:' + id + '"]');
  const checked = async (step, id) => (await item(step, id).getAttribute('aria-pressed')) === 'true';
  for (const [id, drop] of [['D4', 'R9'], ['Q5', 'R11']]) {
    await item(id, id).click();
    assert(await checked('R12', id) && await checked(drop, id));
    assert.equal(await page.locator('#step-' + id + ' > .row .box').getAttribute('aria-pressed'), 'true');
    assert.match(await page.innerText('#step-R12 [data-act="preview:' + id + '"]'), /✓/);
    await item('R12', id).click();
    assert(!await checked(id, id) && !await checked(drop, id));
    await item(drop, id).click();
    assert(await checked(id, id) && await checked('R12', id));
    assert(!await checked('R12', 'R12.0') && !await checked(drop, drop + '.0'));
    await act('undo');
    assert(!await checked(id, id));
  }
  await upload('Location\tName\tID\tCount\nBank\tJagged Diamond Dagger\t1\t1\nBank\tCazic Quill\t2\t1');
  assert.equal(await modal.locator('#proposals input:checked').count(), 2);
  await act('apply');
  await page.reload();
  await act('mode:items');
  await page.selectOption('#status', 'all');
  assert(await checked('Q5', 'Q5') && await checked('D4', 'D4'));
  await act('mode:route');
  await page.fill('#search', 'R12');
  const beforePreview = await saved();
  await page.setViewportSize({ width: 360, height: 760 });
  await page.locator('#step-R12 [data-act="preview:Q5"]').click();
  assert.match(await modal.innerText(), /Completed/);
  assert.match(await modal.innerText(), /Western Karana/);
  assert.equal(await modal.evaluate(el => el.scrollWidth <= el.clientWidth), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.inputValue('#search'), 'R12');
  assert.deepEqual(await saved(), beforePreview);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.fill('#search', 'R4');
  await page.locator('#step-R4 [data-act="preview:E4"]').click();
  assert.match(await modal.innerText(), /Verina Tomb/);
  assert.equal(await modal.locator('[data-act="jump:E4"]').count(), 0);
  await act('close');
  assert.deepEqual(await saved(), beforePreview);
  await page.fill('#search', '');
  await page.locator('#step-R12 [data-act="preview:D4"]').click();
  await act('jump:D4');
  assert(await page.locator('#step-D4.focused').isVisible());
  assert(await checked('D4', 'D4'));
  await item('D4', 'D4').click();
  await item('Q5', 'Q5').click();
  await act('solo:WAR');
  await act('mode:route');
  await page.selectOption('#start', 'permafrost');
  assert.equal((await stepIds())[0], 'W4');

  const backup = await download('export');
  assert.deepEqual(JSON.parse(backup).selected, ['WAR']);
  const inventory = 'Location\tName\tID\tCount\nBank\tGnarled Staff +4\t1\t1';
  const achievement = 'C\tMagician Epic 1.0';
  for (const pair of [[achievement, achievement], [inventory, backup], [inventory, 'unknown']]) {
    await upload(...pair);
    assert.match(await modal.innerText(), /File not recognized/);
    await act('close');
  }
  await upload(achievement, inventory);
  assert.equal(await modal.locator('input:checked').count(), 2);
  await act('apply');
  assert((await saved()).marks.includes('MAG'));
  assert((await saved()).marks.includes('WIZ9.0'));
  await upload(backup);
  assert((await saved()).marks.includes('MAG'));
  await act('restore');
  assert.deepEqual((await saved()).marks, JSON.parse(backup).marks);

  // Simulate a slow disk read. Closing the dialog cancels both success and error UI.
  for (const fail of [false, true]) {
    await act('import');
    await page.evaluate(async fail => {
      let finish;
      const pending = preview([{ size: 1, text: () => new Promise((resolve, reject) => {
        finish = fail ? reject : resolve;
      }) }]);
      modal.close();
      guide();
      finish('C\tMagician Epic 1.0');
      await pending;
    }, fail);
    assert.equal(await modal.locator('h2').innerText(), 'Field guide');
    await act('close');
  }

  // A stale or truncated save must survive even a successful theme write attempt.
  const broken = '{"format":"epic-atlas/1","selected":["WAR"],"marks":[';
  await page.evaluate(([k, value]) => localStorage.setItem(k, value), [key, broken]);
  await page.reload();
  await act('theme');
  assert.match(await page.innerText('#toolbar .warn'), /Auto-save paused/);
  assert.equal(await download('original'), broken);
  assert.equal(await page.evaluate(k => localStorage.getItem(k), key), broken);
  await upload(backup);
  await act('restore');
  assert.equal(await page.locator('#toolbar .warn').count(), 0);
  assert.deepEqual((await saved()).selected, ['WAR']);
  await page.reload();
  assert.deepEqual((await saved()).marks, JSON.parse(backup).marks);
  await page.selectOption('#start', 'permafrost');

  for (const lang of ['en', 'zh-CN']) {
    if (lang !== 'en') await act('lang');
    assert.equal(await page.getAttribute('html', 'lang'), lang);
    for (const width of [1440, 1060, 910, 768, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 800 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, lang + ' overflow');
    }
    await act('map:W4');
    assert.equal(await page.locator('#from').getAttribute('aria-label'), lang === 'en' ? 'Departure zone' : '出发区域');
    await act('zoom:+');
    await act('point:0');
    await page.keyboard.press('/');
    assert.equal(await page.locator('#search').evaluate(el => el === document.activeElement), false);
    assert(await page.locator('#atlas.expanded canvas').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('body.lock, [inert]').count(), 0);
    await act('map:W4');
    await act('expand');
    assert.equal(await page.locator('body.lock, [inert]').count(), 0);
  }
  if (url.startsWith('file:')) {
    await page.click('.logo');
    assert.equal(page.url(), url);
  }
  await act('lang');
  const other = await context.newPage();
  await other.goto(url);
  await act('mark:W4');
  const latest = await saved();
  await other.click('[data-act="theme"]');
  assert.deepEqual(await saved(), latest);
  assert.match(await other.innerText('#toolbar .warn'), /another tab/);
  await other.close();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('quota'); }; });
  await act('undo');
  assert.match(await page.innerText('#toast'), /Storage unavailable/);
  assert.deepEqual(await saved(), latest);
  // Hold the large map bundle back while the rest of the guide is usable.
  const delayed = await context.newPage();
  let failMap;
  const pending = new Promise(resolve => { failMap = resolve; });
  await delayed.route('**/maps.js?*', async route => {
    await pending;
    await route.abort();
  }, { times: 1 });
  const loading = delayed.goto(url, { waitUntil: 'commit' });
  await loading;
  await delayed.locator('#atlas [role="status"]').waitFor();
  await delayed.fill('#search', 'W1');
  failMap();
  await delayed.click('[data-act="retryMap"]');
  await delayed.locator('#atlas canvas').waitFor({ timeout: 90000 });
  assert.equal(await delayed.inputValue('#search'), 'W1');
  await delayed.close();
  assert.deepEqual(errors, []);
  console.log('Browser OK', url);
}

(async () => {
  const browser = await chromium.launch();
  try { await run(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

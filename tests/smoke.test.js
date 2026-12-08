// Loads index.html in jsdom, runs the simulator and checks every panel renders.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;

w.ResizeObserver = class { observe() {} };
w.Element.prototype.scrollIntoView = () => {};
w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {}, set: () => true });
for (const proto of [w.HTMLElement.prototype, w.SVGElement.prototype]) {
  Object.defineProperty(proto, 'clientWidth', { get: () => 900 });
  Object.defineProperty(proto, 'clientHeight', { get: () => 380 });
}
const errors = [];
w.addEventListener('error', e => errors.push(e.message));

const script = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
w.eval(script);
const q = s => w.document.querySelector(s);

setTimeout(() => {
  try {
    assert.ok(q('#chart').innerHTML.length > 1000, 'fan chart drawn');
    assert.match(q('#verdict').textContent, /Most likely, by \d{4}/, 'forecast verdict');
    assert.ok(w.document.querySelectorAll('#preds li').length >= 4, 'predictions listed');
    assert.match(q('#wbig').textContent, /a year|—/, 'cost of waiting');
    assert.ok(q('#sugs').children.length >= 1, 'suggestions');
    assert.ok(q('#osub').textContent.length > 0, 'best-plan search finished');
    assert.ok(q('#par').textContent.includes('Carrying on as today'), 'two lives');
    q('#birth').value = '1990';
    q('#birth').dispatchEvent(new w.Event('change', { bubbles: true }));
    assert.match(q('#cstats').textContent, /weeks lived/, 'life in weeks');
    assert.match(q('#clock').textContent, /seconds of your life are left/, 'life clock');
    assert.ok(w.document.querySelectorAll('#leg li').length >= 2, '1,000 lives legend');
    assert.match(q('#lsub').textContent, /Each dot is one life/, '1,000 lives summary');
    q('#lmode button[data-l="score"]').click();
    assert.match(q('#lsub').textContent, /worst life on the left/, 'sort by score');
    q('#lc').dispatchEvent(new w.MouseEvent('click', { clientX: 300, clientY: 200, bubbles: true }));
    assert.match(q('#who').textContent, /life #\d+/, 'future self is bound to a life');
    // games
    assert.ok(q('.fcard[data-pick="a"]'), 'duel game ready');
    q('.fcard[data-pick="a"]').click();
    assert.ok(q('#aNext'), 'duel reveals the answer');
    q('.gtab[data-g="b"]').click(); q('#bStart').click();
    for (let y = 0; y < 5; y++) { q('[data-dl="b"]').click(); q('#bLive').click(); }
    assert.match(q('#gpanel').textContent, /You beat/, 'year-by-year game finishes');
    q('.gtab[data-g="c"]').click(); q('[data-c="1"]').click();
    assert.match(q('.fb').textContent, /Right|Not quite/, 'Stoic quiz answers');
    // quick start builds a plan
    q('.pc[data-p="remote"]').click();
    q('#qgo').click();
    assert.ok(q('.chip.on').textContent.includes('My plan'), 'quick start creates My plan');
    // Azerbaijani
    q('[data-lang="az"]').click();
    assert.strictEqual(q('h1').textContent, 'Gələcək simulyatoru', 'static text in Azerbaijani');
    assert.match(q('#verdict').textContent, /Çox güman ki/, 'forecast in Azerbaijani');
    assert.match(q('#clock').textContent, /saniyə ömrün qalıb/, 'clock in Azerbaijani');
    assert.ok(q('.chip.on').textContent.includes('Mənim planım'), 'path names translated');
    q('[data-lang="en"]').click();
    assert.strictEqual(q('h1').textContent, 'Future simulator', 'back to English');
    assert.deepStrictEqual(errors, [], 'no runtime errors');
    console.log('All smoke checks passed.');
    process.exit(0);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}, 6000);

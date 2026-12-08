// Loads index.html in jsdom, runs the simulator and checks every panel renders.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;

w.ResizeObserver = class { observe() {} };
w.HTMLCanvasElement.prototype.getContext = () => ({ setTransform() {}, fillRect() {}, set fillStyle(v) {} });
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
    assert.deepStrictEqual(errors, [], 'no runtime errors');
    console.log('All smoke checks passed.');
    process.exit(0);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}, 6000);

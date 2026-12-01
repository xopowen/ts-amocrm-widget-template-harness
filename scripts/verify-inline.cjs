// Verification: prove the built widget is an AMD `define([...])` module with
// zero external dependencies, loadable in a RequireJS-like environment.
//
// 1. Intercept `define` to capture the module shape from script.js.
// 2. Eval script.js in global scope (its anonymous define registers).
// 3. Inspect the widget object: it must expose lifecycle callbacks
//    (render, init, bind_actions, destroy, ...) returning true synchronously.
//
// This proves §8.1: define([...]) shape, no external deps, single module,
// no dynamic imports.
const path = require('path');
const fs = require('fs');
const vm = require('vm');

// ---------- Mock amoCRM runtime globals ----------
globalThis.self = {
  params: { path: '/widgets/demo-widget', widget_code: 'demo-widget', locale: 'ru' },
  langs: {},
  i18n(section) {
    return {};
  },
  render_template(template, params) {
    return `rendered:${template}`;
  },
  render(params, load, error) {
    if ('href' in params) {
      load(`rendered:${params.href}`);
    } else if ('ref' in params) {
      load(`rendered:ref:${params.ref}`);
    } else {
      error(new Error('unknown render params'));
    }
  },
  get_settings() {
    return { widget_code: 'demo-widget' };
  },
  system() {
    return { version: '1.0', lang: 'ru' };
  },
};
globalThis.AMOCRM = { constant: () => undefined };
globalThis.APP = {
  data: {},
  getWidgetsArea: () => 'lcard-1',
  constant: (name, value) => value,
};

// ---------- Browser globals touched by widget init() ----------
globalThis.window = globalThis;
globalThis.document = {
  createElement: function () {
    var attrs = {};
    return {
      className: '',
      textContent: '',
      setAttribute: function (name, value) { attrs[name] = String(value); },
      getAttribute: function (name) { return attrs[name] === undefined ? null : attrs[name]; },
      classList: { add: function () {}, remove: function () {} },
      addEventListener: function () {}, removeEventListener: function () {},
    };
  },
  querySelectorAll: function () { return []; },
};
globalThis.navigator = { userAgent: 'node' };
globalThis.console = console;

// ---------- Capture the anonymous define([...]) from script.js ----------
var captured = null;
var realDefine = globalThis.define || function () {};
globalThis.define = function (arg1, arg2) {
  if (typeof arg1 === 'function') {
    captured = { deps: [], factory: arg1 };
  } else {
    captured = { deps: arg1, factory: arg2 };
  }
};
globalThis.define.amd = {};

// ---------- Eval built script.js (registers its AMD define) ----------
var scriptSrc = fs.readFileSync(path.resolve('widget/script.js'), 'utf8');
vm.runInThisContext(scriptSrc, { filename: 'widget/script.js' });
globalThis.define = realDefine;

var results = [];
var allOk = true;

// 1. Shape check: define([...]) with no dependencies.
if (!captured) {
  results.push(['script.js calls define([...])', false]);
  allOk = false;
} else {
  results.push(['script.js defines AMD module', true]);
  results.push(['dependency list = []', JSON.stringify(captured.deps) === '[]']);
  results.push(['zero external dependencies', captured.deps.length === 0]);
  results.push(['factory is a function', typeof captured.factory === 'function']);
  results.push(['no dynamic import() in source', !/import\s*\(/.test(scriptSrc)]);
}

// 2. Load-check: factory returns widget object with lifecycle callbacks.
if (captured && captured.factory) {
  try {
    var Widget = captured.factory();
    results.push(['factory returns widget object', Widget && typeof Widget === 'object']);

    // Lifecycle callbacks must return true synchronously.
    results.push(['widget.init() returns true', Widget.init() === true]);
    results.push(['widget.bind_actions() returns true', Widget.bind_actions() === true]);
    results.push(['widget.render() returns true', Widget.render('lcard', 'lcard-1') === true]);
    results.push(['widget.destroy() returns true', Widget.destroy() === true]);

    // init_once support
    if (typeof Widget.setInitOnce === 'function') {
      Widget.setInitOnce(true);
      results.push(['widget.setInitOnce exists', true]);
    } else {
      results.push(['widget.setInitOnce exists', false]);
      allOk = false;
    }
  } catch (e) {
    results.push(['factory/init ran without error', false]);
    process.stdout.write('error: ' + e.message + '\n');
    allOk = false;
  }
}

process.stdout.write('\n=== RequireJS AMD load verification ===\n');
results.forEach(function (c) {
  process.stdout.write((c[1] ? 'PASS' : 'FAIL') + ': ' + c[0] + '\n');
  if (!c[1]) allOk = false;
});
process.stdout.write('Result: ' + (allOk ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED') + '\n');
process.exit(allOk ? 0 : 1);

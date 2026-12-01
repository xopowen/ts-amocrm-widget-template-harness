/**
 * Mock of the amoCRM runtime globals for the local RequireJS stand.
 *
 * amoCRM exposes `self`, `AMOCRM`, `APP` globally. This module defines them
 * on `window` so the widget's AMD module and any application code can resolve
 * them at load time. No jQuery dependency — the widget has zero external JS
 * dependencies.
 */
define([], function () {
  var self = {
    params: {
      path: '/widgets/demo-widget/',
      widget_code: 'demo-widget',
      locale: 'ru',
      current_cards: {},
      current_list: {},
      amojo_app: {},
    },
    langs: {
      ru: {
        widget: { name: 'Demo Widget', description: 'Демо' },
        greeting: 'Hello, {name}!',
      },
    },
    i18n: function (section) {
      return (this.langs && this.langs.ru && this.langs.ru[section]) || {};
    },
    render: function (params, load) {
      // System template reference
      if (params.ref) {
        return Promise.resolve('<div>system template: ' + params.ref + '</div>');
      }
      // Widget template by href
      if (params.href) {
        return Promise.resolve('<div>template: ' + params.href + '</div>');
      }
      return Promise.resolve('<div>rendered</div>');
    },
    render_template: function (template, params) {
      var out = template;
      for (var key in params || {}) {
        out = out.split('{{ ' + key + ' }}').join(params[key]);
      }
      return out;
    },
    crm_post: function () {
      return Promise.reject(new Error('crm_post not implemented in mock'));
    },
    system: function () {
      return {
        version: 'mock',
        lang: 'ru',
      };
    },
    set_lang: function (langs) {
      this.langs = langs || this.langs;
    },
  };

  var AMOCRM = {
    constant: function (name) {
      return null;
    },
  };

  var APP = {
    data: {
      current_card: {},
      current_list: {},
    },
    getWidgetsArea: function () {
      return 'right';
    },
    constant: AMOCRM.constant,
  };

  // Attach to window for any code that reads globals directly.
  window.self = self;
  window.AMOCRM = AMOCRM;
  window.APP = APP;

  return { self: self, AMOCRM: AMOCRM, APP: APP };
});

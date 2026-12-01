import { createGreeting } from '../../shared/lib/greeting';
import '../styles/main.scss';
import {
  render,
  init,
  bind_actions,
  destroy,
  onSave,
  onInstall,
  onSource,
  onSalesbotDesignerSave,
  onSelected,
  registerPage,
  setInitOnce,
} from '../amo/callbacks';
import { SettingsPage } from '../../pages/settings/settings-page';
import { LeadsListPage } from '../../pages/lists/leads-list-page';
import { LeadCardPage } from '../../pages/cards/lead-card-page';

/**
 * amoCRM widget entrypoint (AMD module, RequireJS).
 *
 * amoCRM загружает этот модуль через RequireJS и ожидает объект виджета
 * с колбэками жизненного цикла: render, init, bind_actions, destroy,
 * onSave, onInstall, onSource, onSalesbotDesignerSave и т.п.
 * Все колбэки реализованы в app/amo/callbacks и делегируются в
 * WidgetLifecycle / PageRegistry.
 *
 * Нет внешних JavaScript-зависимостей — модуль с нулевыми AMD-зависимостями,
 * один статический entrypoint, без code splitting.
 */

const widget = {
  render,
  init,
  bind_actions,
  destroy,
  onSave,
  onInstall,
  onSource,
  onSalesbotDesignerSave,
  registerPage,
  setInitOnce,
  contacts: {
    selected: (selected: Array<{ id: number }>) => onSelected('contact', selected),
  },
  leads: {
    selected: (selected: Array<{ id: number }>) => onSelected('lead', selected),
  },
  todo: {
    selected: (selected: Array<{ id: number }>) => onSelected('todo', selected),
  },
  customers: {
    selected: (selected: Array<{ id: number }>) => onSelected('customer', selected),
  },
};

// Регистрация демо-страниц для областей amoCRM.
// Страницы создаются заново на каждый render через фабрику.
registerPage('settings', () => new SettingsPage());
registerPage('llist', () => new LeadsListPage());
registerPage('lcard', () => new LeadCardPage());

export default widget;

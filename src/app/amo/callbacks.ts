/**
 * Глобальный объект виджета amoCRM (план §4.1, §7).
 *
 * amoCRM вызывает callbacks этого объекта: render, init, bind_actions,
 * destroy, onSave, onInstall, onSource, onSalesbotDesignerSave и т.п.
 * Все callbacks находятся в app (план §6: amoCRM callbacks только в app).
 *
 * Жизненный цикл delegates в WidgetLifecycle, выбор страницы — в PageRegistry.
 */

import type { Area, Location } from '../../shared/amo/types/areas';
import { normalizeArea, isValidLocation } from '../../shared/amo/types/areas';
import type { PageContext, WidgetAdapter } from '../../shared/amo/page';
import { PageRegistry } from './registry';
import { WidgetLifecycle } from './lifecycle';
import { AmoWidgetAdapter } from './adapter';
import { logger } from '../../shared/logger';
import { handleSalesbotDesignerSave } from '../../features/salesbot-step';

const registry = new PageRegistry();
const lifecycle = new WidgetLifecycle();

/**
 * Построить PageContext из runtime-данных amoCRM.
 */
function buildContext(area: Area, location: Location): PageContext {
  const widget: WidgetAdapter = new AmoWidgetAdapter();
  const controller = new AbortController();
  return { area, location, widget, signal: controller.signal };
}

/**
 * Обработчик render amoCRM.
 */
export function render(area: string, location: string): boolean {
  const a = normalizeArea(area);
  if (!a) {
    logger.warn(`Unknown area '${area}'`);
    return true;
  }
  if (!isValidLocation(location)) {
    logger.warn(`Invalid location '${location}' for area '${a}'`);
    return true;
  }
  const loc = location as Location;
  const factory = registry.select(a);
  if (!factory) {
    logger.warn(`No page registered for area '${a}'`);
    return true;
  }

  const ctx = buildContext(a, loc);
  return lifecycle.render(a, factory, ctx);
}

/** init — вернуть true синхронно. */
export function init(): boolean {
  return lifecycle.init();
}

/** bind_actions — вернуть true синхронно. */
export function bind_actions(): boolean {
  return lifecycle.bindActions();
}

/** destroy — размонтировать текущую страницу. */
export function destroy(): boolean {
  return lifecycle.destroy();
}

/** onSave — передать в onSave, если страница реализует SavablePage. */
export function onSave(): void {
  const page = lifecycle.getCurrentPage();
  if (!page) return;
  registry.invokeOnSave(page);
}

/** contacts/leads/todo/customers.selected — передать в onSelected. */
export function onSelected(type: 'contact' | 'lead' | 'todo' | 'customer', selected: Array<{ id: number }>): void {
  const page = lifecycle.getCurrentPage();
  if (!page) return;
  registry.invokeOnSelected(page, { type, selected });
}

/** onSalesbotDesignerSave — delegates в features/salesbot-step. */
export function onSalesbotDesignerSave(handler_code: string, params: Record<string, unknown>): void {
  handleSalesbotDesignerSave(
    { handler_code, params },
    { crmPost: (url: string, data: Record<string, unknown>) => new AmoWidgetAdapter().api.crmPost(url, data) },
  ).then((result) => {
    if (!result.ok) {
      logger.error('onSalesbotDesignerSave failed', { handler_code, error: result.error });
    }
  });
}

/** onInstall — колбэк установки виджета. */
export function onInstall(): void {
  logger.log('onInstall');
}

/** onSource — колбэк источника лида. */
export function onSource(): void {
  logger.log('onSource');
}

export function registerPage(area: Area, factory: () => import('../../shared/amo/page').BasePage): void {
  registry.register(area, factory as () => import('../../shared/amo/page').BasePage);
}

/**
 * Установить режим init_once. При true повторный render после первого
 * монтирования игнорируется (план §16).
 */
export function setInitOnce(value: boolean): void {
  lifecycle.setInitOnce(value);
}

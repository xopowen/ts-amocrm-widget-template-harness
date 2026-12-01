/**
 * Публичный API shared/amo/page.
 *
 * Страницы импортируют контракты через этот barrel, а не внутренние файлы среза.
 */
export type { Area, Location, System } from '../types/areas';
export type { WidgetAdapter, PageContext, SelectionPayload, SelectablePage, SavablePage } from './types';
export { BasePage } from './base-page';

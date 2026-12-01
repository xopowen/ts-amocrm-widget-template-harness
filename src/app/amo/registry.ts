/**
 * Реестр областей amoCRM (план §4.1, §6).
 *
 * Связывает области с фабриками страниц, выбирает активную страницу,
 * вызывает mount/unmount и capability-методы. Страницы не знают о реестре.
 */

import type { Area } from '../../shared/amo/types/areas';
import type { BasePage } from '../../shared/amo/page';
import type { PageFactory } from './lifecycle';
import type { SelectionPayload, SavablePage, SelectablePage } from '../../shared/amo/page';
import { logger } from '../../shared/logger';

/**
 * Запись реестра: область → фабрика страницы.
 */
interface RegistryEntry {
  area: Area;
  factory: PageFactory;
}

export class PageRegistry {
  private entries: Map<Area, PageFactory> = new Map();
  private currentArea: Area | null = null;
  private currentFactory: PageFactory | null = null;

  /**
   * Зарегистрировать фабрику страницы для области.
   * Срезы одного слоя не импортируются напрямую — регистрация через публичный API.
   */
  register(area: Area, factory: PageFactory): void {
    if (this.entries.has(area)) {
      logger.warn(`Area '${area}' already registered; overwriting factory`);
    }
    this.entries.set(area, factory);
  }

  /**
   * Выбрать активную страницу для области. Создаёт новый экземпляр на каждый mount.
   */
  select(area: Area): PageFactory | null {
    const factory = this.entries.get(area);
    this.currentArea = area;
    this.currentFactory = factory || null;
    return this.currentFactory ?? null;
  }

  /** Текущая активная область. */
  getCurrentArea(): Area | null {
    return this.currentArea;
  }

  /** Текущая фабрика (может быть null, если для области нет страницы). */
  getCurrentFactory(): PageFactory | null {
    return this.currentFactory;
  }

  /** Проверка, поддерживается ли область. */
  has(area: Area): boolean {
    return this.entries.has(area);
  }

  /** Список всех зарегистрированных областей. */
  getAreas(): Area[] {
    return Array.from(this.entries.keys());
  }

  /**
   * Вызвать能力-метод на текущей странице, если она его реализует.
   * Проверка через type guard ('onSelected' in page), а не приведение типов.
   */
  invokeOnSelected(page: BasePage, payload: SelectionPayload): void {
    if ('onSelected' in page && typeof (page as SelectablePage).onSelected === 'function') {
      (page as SelectablePage).onSelected(payload);
    }
  }

  invokeOnSave(page: BasePage): void {
    if ('onSave' in page && typeof (page as SavablePage).onSave === 'function') {
      (page as SavablePage).onSave();
    }
  }
}

/**
 * Жизненный цикл виджета amoCRM (план §6, §13).
 *
 * Централизованно управляет mount/unmount страницы:
 *   render   → размонтировать текущую, создать новую, запустить mount
 *   init     → вернуть true синхронно
 *   bind_actions → вернуть true синхронно
 *   destroy  → размонтировать текущую страницу
 *
 * render/init/bind_actions возвращают true синхронно. Асинхронная работа
 * страницы выполняется внутри mount, не задерживая возврат true.
 */

import type { PageContext } from '../../shared/amo/page';
import type { BasePage } from '../../shared/amo/page';
import { logger } from '../../shared/logger';

/**
 * Фабрика страницы. Создаёт новый экземпляр на каждый mount.
 */
export type PageFactory = () => BasePage;

/**
 * Результат обработки callback — для render/init/bind_actions всегда true.
 */
export type LifecycleResult = boolean;

export class WidgetLifecycle {
  private currentPage: BasePage | null = null;
  private currentFactory: PageFactory | null = null;
  private currentArea: string | null = null;
  private initOnce = false;
  private initializedArea: string | null = null;

  /**
   * Установить режим init_once. При true повторный render для той же области
   * не перемонтирует страницу, если она уже смонтирована (план §16: init_once — осознанно true/false).
   */
  setInitOnce(value: boolean): void {
    this.initOnce = !!value;
  }

  /**
   * render — размонтировать текущую страницу, создать новую, запустить mount.
   * При init_once=true повторный render для той же области игнорируется.
   * При ошибке монтирования — размонтировать и залогировать, вернуть true.
   */
  render(area: string, factory: PageFactory, ctx: PageContext): LifecycleResult {
    // Размонтируем предыдущую страницу в начале render (план §13, практическая модель).
    this.unmountCurrent();

    if (this.initOnce && this.initializedArea === area) {
      // Виджет уже инициализирован для этой области — повторный render не перемонтирует.
      return true;
    }

    this.currentFactory = factory;
    this.currentArea = area;
    this.initializedArea = area;

    const page = factory();
    this.currentPage = page;

    Promise.resolve()
      .then(() => page.mount(ctx))
      .catch((error: unknown) => {
        logger.error(`Page mount failed for area '${area}'`, { area, error });
        this.unmountCurrent();
      });

    return true;
  }

  /** init — вернуть true синхронно. */
  init(): LifecycleResult {
    return true;
  }

  /** bind_actions — вернуть true синхронно. */
  bindActions(): LifecycleResult {
    return true;
  }

  /** destroy — размонтировать текущую страницу. */
  destroy(): LifecycleResult {
    this.unmountCurrent();
    this.currentFactory = null;
    this.currentArea = null;
    return true;
  }

  /** Текущая область (для отладки и логирования). */
  getArea(): string | null {
    return this.currentArea;
  }

  /** Текущая страница (для интеграции с реестром). */
  getCurrentPage(): BasePage | null {
    return this.currentPage;
  }

  private unmountCurrent(): void {
    if (this.currentPage) {
      this.currentPage.unmount();
      this.currentPage = null;
    }
  }
}

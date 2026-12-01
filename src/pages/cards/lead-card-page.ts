/**
 * Страница карточки сделки (lead-card).
 *
 * Простая страница без capability-интерфейсов: только mount/unmount.
 * Зависимости: только `shared`.
 */

import { BasePage } from '../../shared/amo/page';

export class LeadCardPage extends BasePage {
  protected onMount(): void | Promise<void> {
    const { widget } = this.ctx;
    const system = widget.system();
    // Для демо-страницы достаточно зафиксировать montирование в лог.
    void system;
  }

  protected onUnmount(): void {}
}

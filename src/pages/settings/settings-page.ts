/**
 * Страница настроек виджета.
 *
 * amoCRM вызывает `onSave` при нажатии на кнопку сохранения настроек.
 * Страница использует feature `send-record` для отправки конфигурации.
 * Зависимости: только `shared` + `features/send-record` (FSD направление app→pages→features→shared).
 */

import type { SavablePage } from '../../shared/amo/page';
import { BasePage } from '../../shared/amo/page';
import { sendRecord } from '../../features/send-record';

export class SettingsPage extends BasePage implements SavablePage {
  private saved = false;

  protected onMount(): void | Promise<void> {
    const { widget } = this.ctx;
    const settings = widget.getSettings();
    // Страница настроек может отрисовать форму через widget.renderTemplate,
    // но для демо-страницы достаточно отслеживать onSave.
    void settings;
  }

  protected onUnmount(): void {
    this.saved = false;
  }

  onSave(): void | Promise<void> {
    this.saved = true;
    const data = { saved_at: Date.now() };
    return sendRecord(
      { url: '/widgets/settings/save', data },
      this.ctx.widget.api,
    ).then((result) => {
      if (!result.ok) {
        // eslint-disable-next-line no-console
        console.error('Settings save failed', { error: result.error });
      }
    });
  }
}

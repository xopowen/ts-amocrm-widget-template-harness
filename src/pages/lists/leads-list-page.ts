/**
 * Страница списка сделок (leads-list).
 *
 * amoCRM выбирает записи в списке и передаёт их через колбэк
 * `leads.selected(selected)`. Страница реализует `SelectablePage`.
 * Зависимости: только `shared` + `features/send-record`.
 */

import type { SelectablePage, SelectionPayload } from '../../shared/amo/page';
import { BasePage } from '../../shared/amo/page';
import { sendRecord } from '../../features/send-record';

export class LeadsListPage extends BasePage implements SelectablePage {
  private selectedCount = 0;

  protected onMount(): void | Promise<void> {
    this.selectedCount = 0;
  }

  protected onUnmount(): void {
    this.selectedCount = 0;
  }

  onSelected(payload: SelectionPayload): void | Promise<void> {
    if (payload.type !== 'lead') return;

    this.selectedCount = payload.selected.length;
    // Отправляем выбранные лиды на сервер через общую feature.
    return sendRecord(
      {
        url: '/widgets/leads/selected',
        data: { ids: payload.selected.map((item) => item.id), count: this.selectedCount },
      },
      this.ctx.widget.api,
    ).then((result) => {
      if (!result.ok) {
        // eslint-disable-next-line no-console
        console.error('Leads selection save failed', { error: result.error });
      }
    });
  }
}

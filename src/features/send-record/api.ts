/**
 * Feature `send-record` — отправка данных на сервер через amoCRM API.
 *
 * Содержит пользовательский сценарий, не зависящий от конкретной страницы.
 * Используется страницами настроек и карточки (план §7, Этап 7).
 * Зависимость: только `shared` (через PageContext.widget.api).
 */

export interface SendRecordParams {
  url: string;
  data: Record<string, unknown>;
}

export interface SendRecordResult {
  ok: boolean;
  response?: unknown;
  error?: string;
}

/**
 * Отправить запись через widget.api.crmPost.
 * Возвращает нормализованный результат для удобной обработки на странице.
 */
export async function sendRecord(
  params: SendRecordParams,
  api: { crmPost(url: string, data: Record<string, unknown>): Promise<unknown> },
): Promise<SendRecordResult> {
  try {
    const response = await api.crmPost(params.url, params.data);
    return { ok: true, response };
  } catch (error: unknown) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

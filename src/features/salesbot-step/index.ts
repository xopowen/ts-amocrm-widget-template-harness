/**
 * Feature `salesbot-step` — обработка сохранения шага Salesbot.
 *
 * amoCRM вызывает `onSalesbotDesignerSave(handler_code, params)` при сохранении
 * настройки виджета в конструкторе Salesbot. Реализация вынесена в feature,
 * так как не зависит от конкретной страницы.
 * Зависимости: только `shared` (через PageContext.widget.api).
 */

export interface SalesbotDesignerParams {
  handler_code: string;
  params: Record<string, unknown>;
}

/**
 * Обработать сохранение шага Salesbot.
 * Возвращает результат для логирования или дальнейших действий.
 */
export async function handleSalesbotDesignerSave(
  payload: SalesbotDesignerParams,
  api: { crmPost(url: string, data: Record<string, unknown>): Promise<unknown> },
): Promise<{ ok: boolean; error?: string }> {
  try {
    await api.crmPost('/widgets/salesbot/save', {
      handler_code: payload.handler_code,
      params: payload.params,
    });
    return { ok: true };
  } catch (error: unknown) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

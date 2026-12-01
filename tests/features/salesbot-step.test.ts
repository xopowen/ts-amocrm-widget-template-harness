import { describe, it, expect, vi } from 'vitest';
import { handleSalesbotDesignerSave } from '../../src/features/salesbot-step';

describe('salesbot-step feature', () => {
  it('saves handler via api.crmPost and returns ok', async () => {
    const crmPost = vi.fn().mockResolvedValue({ ok: true });
    const result = await handleSalesbotDesignerSave(
      { handler_code: 'handler_1', params: { foo: 'bar' } },
      { crmPost },
    );
    expect(crmPost).toHaveBeenCalledWith('/widgets/salesbot/save', {
      handler_code: 'handler_1',
      params: { foo: 'bar' },
    });
    expect(result).toEqual({ ok: true });
  });

  it('returns error when crmPost rejects', async () => {
    const crmPost = vi.fn().mockRejectedValue(new Error('save failed'));
    const result = await handleSalesbotDesignerSave(
      { handler_code: 'handler_1', params: {} },
      { crmPost },
    );
    expect(result).toEqual({ ok: false, error: 'save failed' });
  });
});

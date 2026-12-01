import { describe, it, expect, vi } from 'vitest';
import { sendRecord, type SendRecordParams } from '../../src/features/send-record';

describe('send-record feature', () => {
  it('sends data via api.crmPost and returns ok result', async () => {
    const crmPost = vi.fn().mockResolvedValue({ status: 'success' });
    const params: SendRecordParams = { url: '/api/save', data: { id: 1 } };
    const result = await sendRecord(params, { crmPost });
    expect(crmPost).toHaveBeenCalledWith('/api/save', { id: 1 });
    expect(result).toEqual({ ok: true, response: { status: 'success' } });
  });

  it('returns error result when api.crmPost rejects', async () => {
    const crmPost = vi.fn().mockRejectedValue(new Error('network error'));
    const params: SendRecordParams = { url: '/api/save', data: {} };
    const result = await sendRecord(params, { crmPost });
    expect(result).toEqual({ ok: false, error: 'network error' });
  });

  it('returns error result when api.crmPost throws non-Error', async () => {
    const crmPost = vi.fn().mockRejectedValue('string error');
    const result = await sendRecord({ url: '/x', data: {} }, { crmPost });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('string error');
  });
});

import { describe, it, expect, vi } from 'vitest';
import { Logger } from '../../src/shared/logger';

describe('Logger', () => {
  it('writes debug message in development', () => {
    const spy = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const logger = new Logger({ production: false });
    logger.debug('test message', { foo: 'bar' });
    expect(spy).toHaveBeenCalledWith('[amo-widget:debug]', 'test message', { foo: 'bar' });
    spy.mockRestore();
  });

  it('suppresses debug in production', () => {
    const spy = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const logger = new Logger({ production: true });
    logger.debug('test message');
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('writes error in production', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const logger = new Logger({ production: true });
    logger.error('error message');
    expect(spy).toHaveBeenCalledWith('[amo-widget:error]', 'error message');
    spy.mockRestore();
  });
});

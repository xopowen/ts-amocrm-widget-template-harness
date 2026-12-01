/**
 * Единая точка логирования ошибок и предупреждений (план §3.3, §6, §13).
 *
 * В production-сборке отладочный вывод подавляется. Ошибки логируются всегда,
 * чтобы не скрыть проблемы на реальном портале.
 */

export type LogLevel = 'debug' | 'log' | 'warn' | 'error';

interface LoggerOptions {
  /** Когда true — отладочный вывод подавляется (production). */
  production: boolean;
}

export class Logger {
  private readonly production: boolean;

  constructor(options: LoggerOptions) {
    this.production = !!options.production;
  }

  debug(message: string, meta?: unknown): void {
    if (this.production) return;
    this.write('debug', message, meta);
  }

  log(message: string, meta?: unknown): void {
    this.write('log', message, meta);
  }

  warn(message: string, meta?: unknown): void {
    this.write('warn', message, meta);
  }

  error(message: string, meta?: unknown): void {
    this.write('error', message, meta);
  }

  private write(level: LogLevel, message: string, meta?: unknown): void {
    const prefix = `[amo-widget:${level}]`;
    if (meta !== undefined) {
      // eslint-disable-next-line no-console
      console[level](prefix, message, meta);
    } else {
      // eslint-disable-next-line no-console
      console[level](prefix, message);
    }
  }
}

/**
 * Экземпляр логгера по умолчанию. Пересоздаётся в app/entrypoints при старте
 * виджета с учётом режима сборки.
 */
export const logger = new Logger({ production: false });

/**
 * BasePage — базовый класс страницы amoCRM (план §6.1).
 *
 * mount/unmount реализованы один раз и не переопределяются страницей.
 * Страница переопределяет только onMount/onUnmount.
 * Ресурсы очищаются через dispose(); подписки отменяются по AbortSignal.
 */

import type { PageContext } from './types';

export abstract class BasePage {
  protected ctx!: PageContext;
  private disposers: Array<() => void> = [];
  private abortHandler?: () => void;
  private mounted = false;

  mount(ctx: PageContext): void | Promise<void> {
    if (this.mounted) return;
    this.mounted = true;
    this.ctx = ctx;
    this.abortHandler = () => this.unmount();
    ctx.signal.addEventListener('abort', this.abortHandler, { once: true });
    return this.onMount();
  }

  unmount(): void {
    if (!this.mounted) return;
    this.mounted = false;
    if (this.abortHandler) {
      this.ctx.signal.removeEventListener('abort', this.abortHandler);
      this.abortHandler = undefined;
    }
    this.onUnmount();
    for (const dispose of this.disposers.splice(0)) dispose();
  }

  protected onMount(): void | Promise<void> {}
  protected onUnmount(): void {}

  protected dispose(dispose: () => void): void {
    this.disposers.push(dispose);
  }

  protected on<K extends keyof HTMLElementEventMap>(
    el: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ): void {
    el.addEventListener(type, handler);
    this.dispose(() => el.removeEventListener(type, handler));
  }
}

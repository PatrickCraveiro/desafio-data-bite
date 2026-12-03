import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { PROMO } from '../../../promo';

@Component({
  selector: 'app-coupon-result',
  templateUrl: './coupon-result.html',
  host: { class: 'flex flex-1 flex-col justify-center gap-5.5' },
})
export class CouponResult {
  readonly firstName = input.required<string>();
  readonly code = input.required<string>();
  readonly restart = output<void>();

  protected readonly promo = PROMO;
  protected readonly copied = signal(false);

  private resetCopied?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetCopied));
  }

  protected async copyCode(): Promise<void> {
    // Se o navegador bloquear a área de transferência, só não mostro o "Copiado",
    // pra não dizer que copiou quando não copiou
    try {
      await navigator.clipboard.writeText(this.code());
    } catch {
      return;
    }

    this.copied.set(true);
    clearTimeout(this.resetCopied);
    this.resetCopied = setTimeout(() => this.copied.set(false), 2000);
  }
}

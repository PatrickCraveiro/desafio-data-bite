import { Component, input, output, signal } from '@angular/core';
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
  readonly codeCopied = output<void>();
  readonly signupClicked = output<void>();

  protected readonly promo = PROMO;
  protected readonly copied = signal(false);

  protected async copyCode(): Promise<void> {
    // Se o navegador bloquear a cópia, não mostra o "Copiado"
    try {
      await navigator.clipboard.writeText(this.code());
    } catch {
      return;
    }

    this.codeCopied.emit();
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }
}

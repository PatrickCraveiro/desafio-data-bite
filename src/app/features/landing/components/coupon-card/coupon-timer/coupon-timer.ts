import { Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { formatTime } from '../../../../../shared/utils/format-time';
import { PROMO } from '../../../promo';

const DURATION_MS = PROMO.countdownSeconds * 1000;

@Component({
  selector: 'app-coupon-timer',
  templateUrl: './coupon-timer.html',
  host: { class: 'flex flex-1 flex-col justify-center gap-5' },
})
export class CouponTimer {
  readonly firstName = input.required<string>();
  readonly endAt = input.required<number>();
  readonly finished = output<void>();

  private readonly now = signal(Date.now());

  private readonly remainingMs = computed(() => Math.max(0, this.endAt() - this.now()));

  protected readonly clock = computed(() => formatTime(this.remainingMs()));
  protected readonly progress = computed(() => 100 - (this.remainingMs() / DURATION_MS) * 100);

  constructor() {
    const interval = setInterval(() => {
      this.now.set(Date.now());

      if (this.remainingMs() === 0) {
        clearInterval(interval);
        this.finished.emit();
      }
    }, 250);

    inject(DestroyRef).onDestroy(() => clearInterval(interval));
  }
}

import { Component, computed, signal } from '@angular/core';
import { PROMO } from '../../promo';
import { CouponForm } from './coupon-form/coupon-form';
import { CouponResult } from './coupon-result/coupon-result';
import { CouponTimer } from './coupon-timer/coupon-timer';

type Stage = 'form' | 'timer' | 'coupon';

@Component({
  selector: 'app-coupon-card',
  imports: [CouponForm, CouponTimer, CouponResult],
  templateUrl: './coupon-card.html',
})
export class CouponCard {
  protected readonly stage = signal<Stage>('form');
  protected readonly name = signal('');
  protected readonly endAt = signal(0);

  // O timer e o cupom chamam a pessoa pelo primeiro nome, então calculo aqui uma vez só
  protected readonly firstName = computed(() => this.name().trim().split(/\s+/)[0]);

  protected onFormSubmitted(name: string): void {
    this.name.set(name);
    this.endAt.set(Date.now() + PROMO.countdownSeconds * 1000);
    this.stage.set('timer');
  }

  protected onRestart(): void {
    this.name.set('');
    this.endAt.set(0);
    this.stage.set('form');
  }
}

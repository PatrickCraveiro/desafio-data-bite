import { Component, computed, signal } from '@angular/core';
import { CouponForm } from './coupon-form/coupon-form';
import { CouponTimer } from './coupon-timer/coupon-timer';

type Stage = 'form' | 'timer' | 'coupon';

@Component({
  selector: 'app-coupon-card',
  imports: [CouponForm, CouponTimer],
  templateUrl: './coupon-card.html',
})
export class CouponCard {
  protected readonly stage = signal<Stage>('form');
  protected readonly name = signal('');

  // O timer e o cupom chamam a pessoa pelo primeiro nome, então calculo aqui uma vez só
  protected readonly firstName = computed(() => this.name().trim().split(/\s+/)[0]);

  protected onFormSubmitted(name: string): void {
    this.name.set(name);
    this.stage.set('timer');
  }
}

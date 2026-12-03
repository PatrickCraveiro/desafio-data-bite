import { Component, input } from '@angular/core';

@Component({
  selector: 'app-coupon-timer',
  templateUrl: './coupon-timer.html',
  host: { class: 'flex flex-1 flex-col justify-center gap-5' },
})
export class CouponTimer {
  protected readonly clock = '01:38';
  protected readonly progress = 18;
  readonly firstName = input.required<string>();
}

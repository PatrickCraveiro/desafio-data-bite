import { CurrencyPipe } from '@angular/common';
import { Component } from '@angular/core';
import { applyDiscount } from '../../../../shared/utils/price';
import { PROMO } from '../../promo';
import { CouponCard } from '../coupon-card/coupon-card';

@Component({
  selector: 'app-hero',
  imports: [CouponCard, CurrencyPipe],
  templateUrl: './hero.html',
})
export class Hero {
  protected readonly promo = PROMO;
  protected readonly finalPrice = applyDiscount(PROMO.basePrice, PROMO.discountPercent);
}

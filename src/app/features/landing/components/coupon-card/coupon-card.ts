import { Component } from '@angular/core';
import { CouponForm } from './coupon-form/coupon-form';

@Component({
  selector: 'app-coupon-card',
  imports: [CouponForm],
  templateUrl: './coupon-card.html',
})
export class CouponCard {}

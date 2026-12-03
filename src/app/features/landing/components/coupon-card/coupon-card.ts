import { Component, computed, effect, inject, signal } from '@angular/core';
import { CouponService } from '../../../../core/services/coupon.service';
import { SavedCoupon, clearCoupon, loadCoupon, saveCoupon } from '../../../../shared/utils/coupon-storage';
import { PROMO } from '../../promo';
import { CouponForm, SubmittedLead } from './coupon-form/coupon-form';
import { CouponResult } from './coupon-result/coupon-result';
import { CouponTimer } from './coupon-timer/coupon-timer';

type Stage = 'form' | 'timer' | 'coupon';

@Component({
  selector: 'app-coupon-card',
  imports: [CouponForm, CouponTimer, CouponResult],
  templateUrl: './coupon-card.html',
})
export class CouponCard {
  private readonly couponService = inject(CouponService);

  protected readonly stage = signal<Stage>('form');
  protected readonly name = signal('');
  protected readonly phone = signal('');
  protected readonly endAt = signal(0);
  protected readonly code = signal('');
  protected readonly couponError = signal(false);

  // O timer e o cupom chamam a pessoa pelo primeiro nome, então calculo aqui uma vez só
  protected readonly firstName = computed(() => this.name().trim().split(/\s+/)[0]);

  constructor() {
    const saved = loadCoupon();
    if (saved) this.restore(saved);

    effect(() => {
      const phone = this.phone();
      if (!phone) return clearCoupon();
      saveCoupon({ name: this.name(), phone, endAt: this.endAt(), code: this.code() });
    });
  }

  private restore(saved: SavedCoupon): void {
    this.name.set(saved.name);
    this.phone.set(saved.phone);
    this.endAt.set(saved.endAt);

    if (saved.code) {
      this.code.set(saved.code);
      this.stage.set('coupon');
    } else if (saved.endAt > Date.now()) {
      this.stage.set('timer');
    } else {
      this.onTimerFinished();
    }
  }

  protected async onFormSubmitted(lead: SubmittedLead): Promise<void> {
    this.name.set(lead.name);
    this.phone.set(lead.phone);
    this.code.set('');
    this.endAt.set(Date.now() + PROMO.countdownSeconds * 1000);

    // Verifica se já existe cadastro para não fazer o usuário esperar novamente
    if (lead.existing) {
      this.stage.set('coupon');
      try {
        this.code.set(await this.couponService.generate(lead.phone, 1));
        return;
      } catch {
        // Se os 2 minutos ainda não terminaram, volta para a fila.
      }
    }

    this.stage.set('timer');
  }

  protected onTimerFinished(): void {
    this.stage.set('coupon');
    this.generateCoupon();
  }

  protected async generateCoupon(): Promise<void> {
    this.couponError.set(false);
    const phone = this.phone();

    try {
      const code = await this.couponService.generate(phone);
      if (this.phone() === phone) this.code.set(code);
    } catch {
      if (this.phone() === phone) this.couponError.set(true);
    }
  }

  protected onRestart(): void {
    this.name.set('');
    this.phone.set('');
    this.endAt.set(0);
    this.code.set('');
    this.couponError.set(false);
    this.stage.set('form');
  }
}

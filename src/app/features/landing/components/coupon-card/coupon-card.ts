import { Component, computed, effect, inject, signal } from '@angular/core';
import { CouponService } from '../../../../core/services/coupon.service';
import { EventService, EventType } from '../../../../core/services/event.service';
import { LeadService } from '../../../../core/services/lead.service';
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
  private readonly eventService = inject(EventService);
  private readonly leadService = inject(LeadService);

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
        const code = await this.couponService.find(lead.phone);
        if (code) {
          this.code.set(code);
          return;
        }

        // Continua a fila pelo horário do servidor, mesmo vindo de outro aparelho
        const startedAt = await this.leadService.findStartedAt(lead.phone);
        if (startedAt) this.endAt.set(startedAt + PROMO.countdownSeconds * 1000);
      } catch {
        // Sem conexão para consultar, segue com os 2 minutos cheios
      }
    }

    if (this.endAt() <= Date.now()) {
      this.onTimerFinished();
      return;
    }

    this.stage.set('timer');
  }

  protected onTimerFinished(): void {
    this.stage.set('coupon');
    this.generateCoupon();
  }

  protected async generateCoupon(): Promise<void> {
    this.couponError.set(false);

    try {
      this.code.set(await this.couponService.generate(this.phone()));
    } catch {
      this.couponError.set(true);
    }
  }

  // Celular como leadId, para saber quem pegou o cupom e não terminou o cadastro
  protected trackEvent(type: EventType): void {
    this.eventService.track(type, this.phone());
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

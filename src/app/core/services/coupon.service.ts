import { Injectable } from '@angular/core';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { PROMO } from '../../features/landing/promo';
import { delay, withTimeout } from '../../shared/utils/async';
import { generateCouponCode } from '../../shared/utils/coupon-code';
import { db } from '../firebase/firestore';

const TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 2_000;
const MAX_ATTEMPTS = 5;

@Injectable({ providedIn: 'root' })
export class CouponService {
  // Tenta algumas vezes, para cobrir falha de rede ou diferença de relógio com o servidor
  async generate(phone: string): Promise<string> {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        return await withTimeout(this.save(phone), TIMEOUT_MS);
      } catch {
        // Se outra aba já gerou o cupom, as regras recusam e usamos o que já existe
        const existing = await this.find(phone).catch(() => null);
        if (existing) return existing;
        await delay(RETRY_DELAY_MS);
      }
    }

    throw new Error('Não foi possível gerar o cupom');
  }

  async find(phone: string): Promise<string | null> {
    const snapshot = await withTimeout(getDoc(doc(db, 'coupons', phone)), TIMEOUT_MS);
    return snapshot.exists() ? snapshot.data()['code'] : null;
  }

  // Cupom e código gravados juntos (batch): ou salva os dois, ou nenhum
  private async save(phone: string): Promise<string> {
    const code = generateCouponCode(PROMO.couponPrefix);

    const batch = writeBatch(db);
    batch.set(doc(db, 'coupons', phone), { code, createdAt: serverTimestamp() });
    batch.set(doc(db, 'couponCodes', code), { phone });
    await batch.commit();

    return code;
  }
}

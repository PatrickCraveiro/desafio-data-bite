import { Injectable, inject } from '@angular/core';
import { PROMO } from '../../features/landing/promo';
import { delay, withTimeout } from '../../shared/utils/async';
import { generateCouponCode } from '../../shared/utils/coupon-code';
import { isPermissionDenied } from '../firebase/errors';
import { FIRESTORE } from '../firebase/firestore';

const TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 2_000;

@Injectable({ providedIn: 'root' })
export class CouponService {
  private readonly db = inject(FIRESTORE);

  async generate(phone: string, attempts = 5): Promise<string> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await withTimeout(this.save(phone), TIMEOUT_MS);
      } catch (error) {
        // Recusado pelas regras: a pessoa já tem cupom, ainda não deu 120s ou o código já existe
        if (isPermissionDenied(error)) {
          const existing = await this.find(phone).catch(() => null);
          if (existing) return existing;
        }

        if (attempt >= attempts) throw error;
        await delay(RETRY_DELAY_MS);
      }
    }
  }

  async find(phone: string): Promise<string | null> {
    const [db, { doc, getDoc }] = await Promise.all([this.db, import('firebase/firestore')]);
    const snapshot = await withTimeout(getDoc(doc(db, 'coupons', phone)), TIMEOUT_MS);
    return snapshot.exists() ? (snapshot.data()['code'] as string) : null;
  }

  // Cupom e código gravados juntos (batch): ou salva os dois, ou nenhum
  private async save(phone: string): Promise<string> {
    const [db, { doc, serverTimestamp, writeBatch }] = await Promise.all([this.db, import('firebase/firestore')]);
    const code = generateCouponCode(PROMO.couponPrefix);

    const batch = writeBatch(db);
    batch.set(doc(db, 'coupons', phone), { code, createdAt: serverTimestamp() });
    batch.set(doc(db, 'couponCodes', code), { phone });
    await batch.commit();

    return code;
  }
}

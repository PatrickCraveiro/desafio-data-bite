import { Injectable, inject } from '@angular/core';
import { withTimeout } from '../../shared/utils/async';
import { onlyDigits } from '../../shared/utils/phone-mask';
import { isPermissionDenied } from '../firebase/errors';
import { FIRESTORE } from '../firebase/firestore';

export interface Lead {
  name: string;
  restaurant: string;
  phone: string;
  email: string;
}

export type LeadResult = 'created' | 'existing';

const TIMEOUT_MS = 10_000;

@Injectable({ providedIn: 'root' })
export class LeadService {
  private readonly db = inject(FIRESTORE);

  // Celular como ID do documento: se já existir, o Firestore recusa e tratamos como cadastro repetido
  async create(lead: Lead): Promise<LeadResult> {
    try {
      await withTimeout(this.save(lead), TIMEOUT_MS);
      return 'created';
    } catch (error) {
      if (isPermissionDenied(error)) return 'existing';
      throw error;
    }
  }

  private async save(lead: Lead): Promise<void> {
    const [db, { doc, serverTimestamp, setDoc }] = await Promise.all([this.db, import('firebase/firestore')]);
    const phone = onlyDigits(lead.phone);

    await setDoc(doc(db, 'leads', phone), {
      name: lead.name.trim(),
      restaurant: lead.restaurant.trim(),
      phone,
      email: lead.email.trim().toLowerCase(),
      createdAt: serverTimestamp(),
    });
  }
}

import { Injectable } from '@angular/core';
import { FirestoreError, doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { withTimeout } from '../../shared/utils/async';
import { onlyDigits } from '../../shared/utils/phone-mask';
import { db } from '../firebase/firestore';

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
  // Celular como ID do documento: se já existir, o Firestore recusa e tratamos como cadastro repetido
  async create(lead: Lead): Promise<LeadResult> {
    try {
      await withTimeout(this.save(lead), TIMEOUT_MS);
      return 'created';
    } catch (error) {
      if ((error as FirestoreError).code === 'permission-denied') return 'existing';
      throw error;
    }
  }

  // Horário em que a pessoa entrou na fila, para o timer ser o mesmo em qualquer aparelho
  async findStartedAt(phone: string): Promise<number | null> {
    const snapshot = await withTimeout(getDoc(doc(db, 'queue', phone)), TIMEOUT_MS);
    return snapshot.exists() ? snapshot.data()['startedAt'].toMillis() : null;
  }

  // Lead e fila gravados juntos (batch), com o mesmo horário do servidor
  private async save(lead: Lead): Promise<void> {
    const phone = onlyDigits(lead.phone);

    const batch = writeBatch(db);
    batch.set(doc(db, 'leads', phone), {
      name: lead.name.trim(),
      restaurant: lead.restaurant.trim(),
      phone,
      email: lead.email.trim().toLowerCase(),
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'queue', phone), { startedAt: serverTimestamp() });
    await batch.commit();
  }
}

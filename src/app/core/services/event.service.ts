import { Injectable } from '@angular/core';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/firestore';

export type EventType = 'page_view' | 'coupon_copied' | 'signup_clicked';

const PAGE_VIEW_KEY = 'databite-page-view';

@Injectable({ providedIn: 'root' })
export class EventService {
  // Não espera a resposta e ignora erro, para o registro de evento nunca travar a página
  track(type: EventType, leadId: string | null = null): void {
    addDoc(collection(db, 'events'), { type, leadId, createdAt: serverTimestamp() }).catch(() => {});
  }

  // Um page_view por sessão, para o F5 não gastar a cota de escrita do plano Spark
  trackPageView(): void {
    if (sessionStorage.getItem(PAGE_VIEW_KEY)) return;
    sessionStorage.setItem(PAGE_VIEW_KEY, 'true');
    this.track('page_view');
  }
}

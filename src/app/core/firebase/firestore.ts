import { InjectionToken } from '@angular/core';
import type { Firestore } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

// Firestore carregado sob demanda: o SDK só é baixado quando alguém usa, deixando a página inicial leve
export const FIRESTORE = new InjectionToken<Promise<Firestore>>('FIRESTORE', {
  providedIn: 'root',
  factory: async () => {
    const [{ initializeApp }, { getFirestore }] = await Promise.all([
      import('firebase/app'),
      import('firebase/firestore'),
    ]);
    return getFirestore(initializeApp(environment.firebase));
  },
});

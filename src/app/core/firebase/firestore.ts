import { InjectionToken } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { Firestore, getFirestore } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

// Inicializa o Firebase e cria um token de injeção para o Firestore, que pode ser usado em qualquer lugar da aplicação
export const FIRESTORE = new InjectionToken<Firestore>('FIRESTORE', {
  providedIn: 'root',
  factory: () => getFirestore(initializeApp(environment.firebase)),
});

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

export const db = getFirestore(initializeApp(environment.firebase));

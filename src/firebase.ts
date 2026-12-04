import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported, Analytics } from 'firebase/analytics';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyBJpH-ssYR4Nj_FP3jbtQpvhVb7FH8Q3K8',
  authDomain: 'sibunyann-19a17.firebaseapp.com',
  databaseURL: 'https://sibunyann-19a17-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'sibunyann-19a17',
  storageBucket: 'sibunyann-19a17.firebasestorage.app',
  messagingSenderId: '876056845334',
  appId: '1:876056845334:web:1ecd7d81e5592cbce82937',
  measurementId: 'G-F3VMDN1B1D',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getDatabase(app);

export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics errors in restricted browser environments
    });
}

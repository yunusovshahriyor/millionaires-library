import { ref, get } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import type { AppSettings } from '../types/book';

const SETTINGS_PATH = 'Settings';

export const fetchSettings = async (): Promise<AppSettings | null> => {
  if (!firebaseReady || !realtimeDb) {
    return null;
  }

  try {
    const snapshot = await get(ref(realtimeDb, SETTINGS_PATH));
    if (!snapshot.exists()) {
      return null;
    }

    return snapshot.val() as AppSettings;
  } catch (error) {
    console.error('Error fetching settings:', error);
    return null;
  }
};



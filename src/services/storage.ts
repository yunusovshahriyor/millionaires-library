import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, firebaseReady } from '../lib/firebase';

// Upload кардани сурат ба Firebase Storage
export const uploadUserAvatar = async (
  userId: string,
  file: File
): Promise<string> => {
  if (!storage || !firebaseReady) {
    throw new Error('Firebase Storage омода нест');
  }

  try {
    // Эҷоди номи файл
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `avatars/${userId}/${timestamp}.${fileExtension}`;

    // Эҷоди reference
    const storageRef = ref(storage, fileName);

    // Upload кардани файл
    await uploadBytes(storageRef, file);

    // Гирифтани URL-и файл
    const downloadURL = await getDownloadURL(storageRef);

    return downloadURL;
  } catch (error: any) {
    throw new Error(`Хатогие дар upload кардани сурат: ${error.message}`);
  }
};


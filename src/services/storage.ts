import { auth } from '../lib/firebase';

// Сурати профил ба Cloudflare R2 тавассути Worker бор мешавад (r2-worker/).
const UPLOAD_URL = ((import.meta.env.VITE_UPLOAD_URL as string) || '').replace(/\/+$/, '');

export const uploadUserAvatar = async (_userId: string, file: File): Promise<string> => {
  if (!UPLOAD_URL) throw new Error('VITE_UPLOAD_URL муайян нашудааст');
  const user = auth?.currentUser;
  if (!user) throw new Error('Аввал ворид шавед');
  const token = await user.getIdToken();

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const key = `avatars/${user.uid}/${Date.now()}.${ext}`;

  const res = await fetch(`${UPLOAD_URL}/upload?key=${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': file.type || 'image/jpeg' },
    body: file,
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok || !body.url) {
    throw new Error(`Хатогие дар upload кардани сурат: ${body.error || res.status}`);
  }
  return body.url as string;
};

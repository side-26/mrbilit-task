import { z } from 'zod';
const apiBaseUrl = z
  .string()
  .url()
  .refine((raw) => {
    if (!URL.canParse(raw)) return false;
    const url = new URL(raw);
    return (
      /^https?:\/\//i.test(raw) &&
      !url.username &&
      !url.password &&
      !/[?#\s]/.test(raw) &&
      !raw.split('/')[2].includes('@')
    );
  })
  .safeParse(import.meta.env.VITE_API_BASE_URL);
if (!apiBaseUrl.success) throw Error('Invalid VITE_API_BASE_URL');
export const env = Object.freeze({ apiBaseUrl: apiBaseUrl.data.replace(/\/+$/, '') });

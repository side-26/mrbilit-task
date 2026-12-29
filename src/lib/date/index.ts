import { format } from 'date-fns-jalali';
export function serializeDate(d: Date) {
  return [
    String(d.getFullYear()).padStart(4, '0'),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export function parseDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(y, m - 1, d);
  date.setHours(0, 0, 0, 0);
  return serializeDate(date) === value ? date : undefined;
}
export function jalali(value: Date | string) {
  const d = typeof value === 'string' ? parseDate(value) : value;
  return d && Number.isFinite(d.getTime())
    ? format(d, 'yyyy/MM/dd').replace(/\d/g, (n) => '۰۱۲۳۴۵۶۷۸۹'[Number(n)])
    : '—';
}

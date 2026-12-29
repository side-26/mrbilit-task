import { it, expect } from 'vitest';
import { HTTP_STATUS } from './http-status';
it('uses unique HTTP codes within range', () => {
  const codes = Object.values(HTTP_STATUS);
  expect(new Set(codes).size).toBe(codes.length);
  expect(codes.every((n) => Number.isInteger(n) && n >= 100 && n < 600)).toBe(true);
});

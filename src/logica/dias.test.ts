import { expect, test } from 'vitest';
import { diaLocal, diasHasta } from './dias';

test('el día local es UTC-6: empieza a las 06:00 UTC', () => {
  expect(diaLocal(new Date('2026-12-28T05:59:00Z'))).toBe('2026-12-27');
  expect(diaLocal(new Date('2026-12-28T06:00:00Z'))).toBe('2026-12-28');
});

test('diasHasta lista n días seguidos, del más antiguo al dado', () => {
  const dias = diasHasta('2026-03-02', 3);
  expect(dias).toEqual(['2026-02-28', '2026-03-01', '2026-03-02']);
  expect(diasHasta('2026-12-27', 30)).toHaveLength(30);
  expect(diasHasta('2026-12-27', 30)[0]).toBe('2026-11-28');
});

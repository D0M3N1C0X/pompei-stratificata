// La collana comune con Firenze 1216: i file corrispondono al manifest firmato.
import { it, expect } from 'vitest';
import { verifica } from '../src/collana/collana.mjs';

it('la collana non è stata cambiata senza una nuova firma', () => {
  const { versione, errori } = verifica();
  expect(errori).toEqual([]);
  expect(versione).toMatch(/^\d+\.\d+\.\d+$/);
});

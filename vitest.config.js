// I test delle funzioni pure (test/): girano in Node, senza il browser e senza
// la build; vite.config.js ha la radice in src/, qui serve quella del repository.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: '.',
  test: { include: ['test/**/*.test.js'], environment: 'node' }
});

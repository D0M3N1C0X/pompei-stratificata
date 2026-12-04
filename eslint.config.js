/*
   ESLint — le regole che avrebbero fermato i guasti veri del progetto.

   · no-use-before-define (variabili): il 25 novembre 2026 introEl e
     VOLO_INGRESSO erano lette in passo() prima della loro dichiarazione
     più in basso in app.js: «Cannot access before initialization», solo in
     Chrome e solo alla prova d'avvio. Le funzioni sono escluse (si sollevano
     da sole); le classi e le variabili no.
   · no-undef: un nome scritto male è un errore subito, non a metà scena.
   · no-unused-vars: avvisa, non blocca (molti argomenti restano per firma).

   Il resto di «recommended» resta com'è. Gli script per Node (scripts/,
   strumenti/) hanno i globali di Node; i sorgenti in src/ quelli del browser.
*/
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'node_modules/**', 'app/**', 'index.html', 'sw.js', 'dossier/**', 'esterni/**', 'ricerca/**', 'site-assets/**', 'schermate/**', 'store/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.browser } },
    rules: {
      'no-use-before-define': ['error', { functions: false, classes: true, variables: true, allowNamedExports: false }],
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }]
    }
  },
  {
    files: ['scripts/**/*.{js,mjs}', 'src/collana/collana.mjs', '*.config.js', 'test/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.node } },
    rules: { 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }], 'no-empty': ['error', { allowEmptyCatch: true }] }
  },
  {
    // i giri di verifica girano dentro la pagina (prova-avvio li valuta con eval)
    files: ['scripts/giro*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: { ...globals.browser } }
  }
];

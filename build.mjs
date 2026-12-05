import { build } from 'esbuild';
await build({
  entryPoints: ['src/ui/main.ts'],
  bundle: true,
  outfile: 'dist/bundle.js',
  format: 'esm',
  target: 'es2022',
  logLevel: 'info',
});

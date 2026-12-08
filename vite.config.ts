import { defineConfig } from 'vite';

export default defineConfig({
  // Relative assets work at /WizardSurvivors/ and when previewing dist locally.
  base: './',
  build: { chunkSizeWarningLimit: 1600, rollupOptions: { output: { manualChunks: (id) => id.includes('node_modules/phaser') ? 'phaser' : undefined } } },
});

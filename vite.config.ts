import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The /api/llm dev-server plugin is added by the logic slice.
export default defineConfig({
  plugins: [react()],
  server: { port: 5183, strictPort: true },
  preview: { port: 5183, strictPort: true },
});

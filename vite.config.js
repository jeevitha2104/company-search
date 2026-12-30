import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Runs the Node API inside the dev server, so "npm run dev" is the only command needed.
const api = {
  name: 'local-api',
  async configureServer(server) {
    for (const name of ['search', 'export', 'check']) {
      const { default: handler } = await import(`./api/${name}.js`);
      server.middlewares.use(`/api/${name}`, handler);
    }
  },
};

export default defineConfig({ plugins: [react(), api] });

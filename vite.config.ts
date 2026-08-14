import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [plugin()],
    base: './', // важно для Electron
    server: {
        port: 50839,
    },
});
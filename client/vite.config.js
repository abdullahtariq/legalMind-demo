/*
File: vite.config.ts
Purpose: Configures Vite build/test behavior for the frontend app.
Key Features:
- Registers React plugin and path alias resolution
- Prioritizes TypeScript source files over parallel JavaScript copies
Dependencies:
- Parent: npm scripts (dev/build/test)
- Children: None
- External: vite, @vitejs/plugin-react, vitest
*/
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
        extensions: ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.json'],
    },
    test: {
        environment: 'jsdom',
        setupFiles: './src/test/setup.ts',
        css: true,
    },
});

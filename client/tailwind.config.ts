import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1A2A37',
        steel: '#4E5D6C',
        mist: '#F3F5F7',
        line: '#D8DEE4',
        accent: '#244A66',
        success: '#227A4C',
        danger: '#A73737',
      },
      boxShadow: {
        panel: '0 1px 2px rgba(16, 24, 40, 0.06)',
      },
      borderRadius: {
        panel: '14px',
      },
    },
  },
  plugins: [forms],
};

export default config;

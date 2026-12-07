/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Sampled from the reference screenshots
        teal: { DEFAULT: '#0A3A3B', ring: '#2E5556', dark: '#062A2B' },
        mint: { bg: '#F3FDFB', banner: '#93F2BC', pattern: '#D5ECE6' },
        brand: { DEFAULT: '#00875A', dark: '#006E49', soft: '#4FC08D', light: '#E3F6EC' },
        pill: { DEFAULT: '#2F7FC0', bg: '#EAF4FD' },
        ink: { DEFAULT: '#1B1F1E', soft: '#5C6563' },
        // Reviewer chrome (outside the phone), after supermemory.ai's editorial style
        rv: { bg: '#F7F7F8', ink: '#091120', mute: '#5B6170', line: '#E4E5E9', blue: '#175CD4', blueDark: '#1249AA' },
      },
      fontFamily: {
        sans: ['"Noto Sans"', '"Noto Sans Kannada"', 'system-ui', 'sans-serif'],
        ui: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', '"Iowan Old Style"', 'Georgia', 'serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '20%,60%': { transform: 'translateX(-8px)' },
          '40%,80%': { transform: 'translateX(8px)' },
        },
        pop: { '0%': { transform: 'scale(.6)', opacity: '0' }, '70%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        rise: { '0%': { transform: 'translateY(16px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        ring: { '0%': { boxShadow: '0 0 0 0 rgba(0,135,90,.45)' }, '100%': { boxShadow: '0 0 0 18px rgba(0,135,90,0)' } },
      },
      animation: {
        shake: 'shake .45s ease-in-out',
        pop: 'pop .45s ease-out both',
        rise: 'rise .35s ease-out both',
        ring: 'ring 1.4s ease-out infinite',
      },
    },
  },
  plugins: [],
};

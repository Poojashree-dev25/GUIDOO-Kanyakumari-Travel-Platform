/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0E4D3B',
          dark: '#09372A',
          light: '#166B53',
          muted: '#2A6352',
        },
        ivory: {
          DEFAULT: '#F8F3E6',
          soft: '#FCF9F2',
          deep: '#EFE7D4',
        },
        terracotta: {
          DEFAULT: '#C65A3A',
          dark: '#A4462A',
          light: '#D97455',
        },
        gold: {
          DEFAULT: '#D4AF37',
          dark: '#B29024',
          soft: '#E6CC75',
        },
        charcoal: {
          DEFAULT: '#1F2925',
          soft: '#3E4B45',
          muted: '#5D6B64',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -24px rgba(14, 77, 59, 0.22)',
        card: '0 10px 30px -18px rgba(31, 41, 37, 0.18)',
        'card-hover': '0 24px 48px -22px rgba(14, 77, 59, 0.28)',
      },
      borderRadius: {
        editorial: '1.25rem',
      },
    },
  },
  plugins: [],
};

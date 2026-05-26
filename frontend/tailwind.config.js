/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Olive / forest-green chrome (was: pure dark ink).
        // Goes very dark at 950 and lifts toward warmer olive at 500.
        ink: {
          950: '#070b04',
          900: '#0f1a0a',
          850: '#131c0c',
          800: '#1a1f0f',
          750: '#1f2614',
          700: '#262d18',
          600: '#33391f',
          500: '#444a2a',
        },
        // Bright cinema-marquee red, used as THE accent.
        // (We override tailwind's default red so any utility like `bg-red-500` matches the brief.)
        red: {
          50:  '#fff1f1',
          100: '#ffd8d8',
          200: '#ffb1b1',
          300: '#ff8585',
          400: '#fb5050',
          500: '#e63030',
          600: '#c22121',
          700: '#9e1818',
          800: '#7a1313',
          900: '#5a0d0d',
        },
        cream: '#f3f0e6',
      },
      fontFamily: {
        // Heading face: bold condensed display
        display: ['"Bebas Neue"', '"Anton"', '"Oswald"', 'Impact', 'system-ui', 'sans-serif'],
        sans:    ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        // Red marquee glow replaces the old gold glow
        glow: '0 0 50px -10px rgba(230,48,48,0.55)',
        card: '0 10px 40px -10px rgba(0,0,0,0.75)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.04)',
      },
      backgroundImage: {
        'noise':
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        // Cinema-with-green-lighting hero gradient
        'hero-fade':
          'linear-gradient(to top, rgba(7,11,4,1) 0%, rgba(15,26,10,0.85) 30%, rgba(15,26,10,0.3) 70%, rgba(15,26,10,0.0) 100%)',
        'green-glow':
          'radial-gradient(ellipse at 30% 40%, rgba(94,130,40,0.18) 0%, rgba(15,26,10,0.0) 65%), radial-gradient(ellipse at 75% 80%, rgba(230,48,48,0.10) 0%, rgba(15,26,10,0.0) 70%)',
      },
      letterSpacing: {
        'marquee': '0.18em',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        flicker: {
          '0%, 100%': { opacity: 1 },
          '45%':      { opacity: 0.96 },
          '50%':      { opacity: 0.7 },
          '55%':      { opacity: 0.97 },
        },
      },
      animation: {
        fadeIn:  'fadeIn 0.5s ease-out forwards',
        shimmer: 'shimmer 2s linear infinite',
        flicker: 'flicker 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

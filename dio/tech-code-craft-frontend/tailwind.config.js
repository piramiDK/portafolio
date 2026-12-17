/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['Orbitron', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        craft: {
          navy: '#040B2D',
          blue: '#062B78',
          cyan: '#19D7FF',
          sky: '#72EAFF',
          glow: '#176BFF',
        },
      },
      boxShadow: {
        glow: '0 0 35px rgba(25, 215, 255, 0.35)',
        card: '0 20px 80px rgba(0, 0, 0, 0.35)',
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(25,215,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(25,215,255,.08) 1px, transparent 1px)',
        radialblue: 'radial-gradient(circle at 30% 20%, rgba(25, 215, 255, .22), transparent 28%), radial-gradient(circle at 80% 10%, rgba(23, 107, 255, .25), transparent 30%), linear-gradient(135deg, #03071F 0%, #061A4E 45%, #020617 100%)',
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2.8s ease-in-out infinite',
        marquee: 'marquee 22s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(25, 215, 255, .35)' },
          '50%': { boxShadow: '0 0 60px rgba(25, 215, 255, .72)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};

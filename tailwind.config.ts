import type { Config } from 'tailwindcss'
import tailwindcssAnimate from 'tailwindcss-animate'

export default {
  darkMode: 'class',
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}'
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px'
      }
    },
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        inter: ['Inter', 'sans-serif']
      },
      colors: {
        // Primary brand colors (blue)
        blue: {
          primary: '#4196E0',
          secondary: '#5BA6E8',
          dark: '#2E7DC1',
          accent: '#6BB6F0',
          glow: 'rgba(65, 150, 224, 0.15)'
        },
        // Background colors
        bg: {
          primary: '#000000',
          secondary: '#0a0a0a',
          tertiary: '#141414',
          card: '#1a1a1a',
          'card-hover': 'rgba(26, 26, 26, 0.8)'
        },
        // Text colors
        text: {
          primary: '#ffffff',
          secondary: '#a0a0a0',
          muted: '#666666'
        },
        // Border colors
        border: {
          DEFAULT: '#2a2a2a',
          hover: 'rgba(65, 150, 224, 0.3)'
        },
        // Legacy brand colors (kept for compatibility)
        brand: {
          purple: '#8B3CF6',
          blue: '#4196E0',
          indigo: '#6366F1'
        },
        cgp: {
          purple: '#9810FA',
          blue: '#155DFC',
          indigo: '#432DD7',
          purpleDark: '#8200DB',
          success: '#008236'
        },
        // Theme colors (using CSS variables)
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        destructive: {
          DEFAULT: '#ef4444',
          foreground: '#FFFFFF'
        },
        success: '#22c55e',
        error: '#ef4444',
        warning: '#facc15',
        info: '#4196E0',
        // Gray/zinc scale
        gray: {
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          800: '#1f2937'
        },
        zinc: {
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b'
        }
      },
      backgroundImage: {
        // Primary gradients
        'blue-gradient': 'linear-gradient(135deg, #4196E0, #5BA6E8, #6BB6F0)',
        'button-gradient':
          'linear-gradient(to right, rgba(65, 150, 224, 0.8), rgba(91, 166, 232, 0.8))',
        'scrollbar-gradient': 'linear-gradient(180deg, #4196E0, #5BA6E8)',
        'scrollbar-hover': 'linear-gradient(180deg, #5BA6E8, #6BB6F0)',
        'progress-gradient': 'linear-gradient(90deg, #4196E0, #5BA6E8)',
        // Legacy gradients (kept for compatibility)
        'brand-gradient': 'linear-gradient(135deg, #8B3CF6 0%, #2563EB 100%)',
        'cgp-gradient':
          'linear-gradient(148.584986deg, #9810FA 0%, #155DFC 50%, #432DD7 100%)'
      },
      boxShadow: {
        // Blue-themed shadows
        'card-hover': '0 20px 40px rgba(65, 150, 224, 0.2)',
        'glow-blue': '0 0 20px rgba(65, 150, 224, 0.3)',
        'glow-blue-strong':
          '0 0 30px rgba(65, 150, 224, 0.5), 0 0 60px rgba(65, 150, 224, 0.3)',
        progress: '0 0 10px rgba(65, 150, 224, 0.5)',
        'focus-ring': '0 0 0 3px rgba(65, 150, 224, 0.1)',
        button:
          '0 10px 15px -3px rgba(65, 150, 224, 0.2), 0 4px 6px -2px rgba(65, 150, 224, 0.1)',
        // Legacy shadows (kept for compatibility)
        elegant:
          '0 4px 20px -4px hsl(var(--primary) / 0.25), 0 0 0 1px hsl(var(--primary) / 0.05)',
        soft: 'var(--shadow-soft)',
        glow: 'var(--shadow-glow)',
        card: 'var(--shadow-card)'
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0'
          },
          to: {
            height: 'var(--radix-accordion-content-height)'
          }
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)'
          },
          to: {
            height: '0'
          }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' }
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' }
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        float: 'float 3s ease-in-out infinite',
        'fade-in': 'fade-in 0.6s ease-out',
        'scale-in': 'scale-in 0.4s ease-out',
        'pulse-soft': 'pulse-soft 2.5s ease-in-out infinite'
      }
    }
  },
  plugins: [tailwindcssAnimate]
} satisfies Config

import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

export default {
	darkMode: ['class'],
	// Only `src` exists in this project; the stray pages/components/app globs
	// that shipped with the template matched nothing.
	content: ['./index.html', './src/**/*.{ts,tsx}'],
	prefix: '',
	theme: {
		container: {
			center: true,
			// Tight gutters on phones, generous on desktop.
			padding: {
				DEFAULT: '1rem',
				sm: '1.5rem',
				lg: '2rem'
			},
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				sans: [
					'Inter',
					'ui-sans-serif',
					'system-ui',
					'-apple-system',
					'Segoe UI',
					'Roboto',
					'Helvetica Neue',
					'Arial',
					'sans-serif'
				],
				mono: [
					'ui-monospace',
					'SFMono-Regular',
					'JetBrains Mono',
					'Menlo',
					'Consolas',
					'monospace'
				]
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))'
				},
				metal: {
					foreground: 'hsl(var(--metal-foreground))'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					foreground: 'hsl(var(--warning-foreground))'
				},
				chart: {
					1: 'hsl(var(--chart-1))',
					2: 'hsl(var(--chart-2))',
					3: 'hsl(var(--chart-3))',
					4: 'hsl(var(--chart-4))',
					5: 'hsl(var(--chart-5))'
				}
			},
			backgroundImage: {
				'gradient-primary': 'var(--gradient-primary)',
				'gradient-success': 'var(--gradient-success)',
				'gradient-destructive': 'var(--gradient-destructive)',
				'gradient-surface': 'var(--gradient-surface)',
				'gradient-sheen': 'var(--gradient-sheen)',
				'gradient-metal': 'var(--gradient-metal)',
				'gradient-chrome': 'var(--gradient-chrome)',
				'gradient-wordmark': 'var(--gradient-wordmark)'
			},
			boxShadow: {
				elevation: 'var(--shadow-elevation)',
				raised: 'var(--shadow-raised)',
				glow: 'var(--shadow-glow)',
				metal: 'var(--shadow-metal)'
			},
			transitionTimingFunction: {
				smooth: 'cubic-bezier(0.4, 0, 0.2, 1)'
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'fade-in': {
					from: { opacity: '0' },
					to: { opacity: '1' }
				},
				'fade-up': {
					from: { opacity: '0', transform: 'translateY(12px)' },
					to: { opacity: '1', transform: 'translateY(0)' }
				},
				'scale-in': {
					from: { opacity: '0', transform: 'scale(0.97)' },
					to: { opacity: '1', transform: 'scale(1)' }
				},
				shimmer: {
					'100%': { transform: 'translateX(100%)' }
				},
				/* Quote tick feedback: a brief wash of gain/loss colour. */
				'flash-gain': {
					'0%': { backgroundColor: 'hsl(var(--success) / 0.22)' },
					'100%': { backgroundColor: 'transparent' }
				},
				'flash-loss': {
					'0%': { backgroundColor: 'hsl(var(--destructive) / 0.22)' },
					'100%': { backgroundColor: 'transparent' }
				},
				'pulse-ring': {
					'0%': { boxShadow: '0 0 0 0 hsl(var(--success) / 0.5)' },
					'70%': { boxShadow: '0 0 0 6px hsl(var(--success) / 0)' },
					'100%': { boxShadow: '0 0 0 0 hsl(var(--success) / 0)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.4s ease-out both',
				'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
				'scale-in': 'scale-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) both',
				shimmer: 'shimmer 1.6s infinite',
				'flash-gain': 'flash-gain 0.9s ease-out',
				'flash-loss': 'flash-loss 0.9s ease-out',
				'pulse-ring': 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
			}
		}
	},
	plugins: [tailwindcssAnimate]
} satisfies Config;

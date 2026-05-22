import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const customConfig = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          50:  { value: '#e5f1ff' },
          100: { value: '#cce4ff' },
          200: { value: '#99c9ff' },
          300: { value: '#66adff' },
          400: { value: '#3392ff' },
          500: { value: '#007AFF' }, // Apple Blue primary
          600: { value: '#0062cc' },
          700: { value: '#004999' },
          800: { value: '#003166' },
          900: { value: '#001833' },
        },
      },
      fonts: {
        heading: { value: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif` },
        body:    { value: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif` },
      },
      radii: {
        card: { value: '16px' },
        button: { value: '12px' },
        input: { value: '10px' },
      },
      shadows: {
        apple: { value: '0 4px 24px rgba(0, 0, 0, 0.08)' },
        appleHov: { value: '0 12px 36px rgba(0, 0, 0, 0.15)' }
      }
    },
  },
  globalCss: {
    'body': {
      bg: '#fbfbfd',
      color: 'gray.800',
    },
    'button': {
      borderRadius: 'button',
      fontWeight: 'semibold',
      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    },
    'input': {
      borderRadius: 'input',
      bg: 'white',
      borderWidth: '1px',
      borderColor: 'gray.200',
      boxShadow: 'sm',
      transition: 'all 0.2s',
      _focus: {
        borderColor: 'brand.500',
        boxShadow: '0 0 0 2px var(--chakra-colors-brand-500)',
      }
    },
    '.chakra-card': {
      shadow: 'apple',
      borderWidth: '0 !important',
      borderRadius: 'card',
      bg: 'white',
    }
  }
});

export const system = createSystem(defaultConfig, customConfig);

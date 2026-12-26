import next from 'eslint-config-next/core-web-vitals'
import ts from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...ts,
  {
    rules: {
      // Artwork is pre-encoded in several widths; next/image would re-encode it at run time.
      '@next/next/no-img-element': 'off',
    },
  },
  {
    // three.js objects are mutable by design; React only owns their lifetime.
    files: ['src/components/three/**'],
    rules: { 'react-hooks/immutability': 'off' },
  },
  {
    // react-hook-form's watch() opts this one form out of the compiler, which is fine.
    files: ['src/components/forms/BookingForm.tsx'],
    rules: { 'react-hooks/incompatible-library': 'off' },
  },
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', 'test-results/**', 'playwright-report/**'] },
]
export default config

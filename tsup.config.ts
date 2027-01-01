import { defineConfig } from 'tsup'
import { vanillaExtractPlugin } from '@vanilla-extract/esbuild-plugin'

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
      'tokens/index': 'src/tokens/index.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    splitting: true,
    treeshake: true,
    sourcemap: true,
    clean: true,
    outDir: 'dist',
    external: ['react', 'react-dom'],
    esbuildPlugins: [vanillaExtractPlugin()],
    // The brand fonts: copied to dist/fonts and linked from index.css
    loader: { '.woff2': 'file' },
    esbuildOptions(options) {
      options.jsx = 'automatic'
      options.assetNames = 'fonts/[name]'
    },
  },
  {
    entry: {
      'native/index': 'src/native/index.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    splitting: true,
    treeshake: true,
    sourcemap: true,
    outDir: 'dist',
    external: ['react', 'react-native', 'react-native-svg', 'expo-router', 'achery-ui'],
    esbuildOptions(options) {
      options.jsx = 'automatic'
    },
  },
])

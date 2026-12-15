import type { Preview, Decorator } from '@storybook/react'
import React from 'react'
import { AcheryProvider } from '../src/theme/ThemeProvider'
import type { AccentColor, ThemeMode, Metal } from '../src/types/theme'
import { accentColorNames } from '../src/tokens/accents'

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    theme: {
      name: 'Theme',
      defaultValue: 'light',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    accent: {
      name: 'Accent',
      defaultValue: 'terracotta',
      toolbar: {
        icon: 'paintbrush',
        // Every accent the tokens define, so new ones appear here without a second list to maintain
        items: accentColorNames.map((name) => ({ value: name, title: name[0].toUpperCase() + name.slice(1) })),
        dynamicTitle: true,
      },
    },
    metal: {
      name: 'Metal',
      defaultValue: 'auto',
      toolbar: {
        icon: 'category',
        items: [
          { value: 'auto', title: "The accent's metal" },
          { value: 'gold', title: 'Gold' },
          { value: 'silver', title: 'Silver' },
          { value: 'copper', title: 'Copper' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    ((Story, ctx) => {
      const theme = (ctx.globals['theme'] as ThemeMode | undefined) ?? 'light'
      const accent = (ctx.globals['accent'] as AccentColor) ?? 'terracotta'
      const metalGlobal = ctx.globals['metal'] as Metal | 'auto' | undefined
      const metal = metalGlobal && metalGlobal !== 'auto' ? metalGlobal : undefined
      return (
        <AcheryProvider
          defaultTheme={theme}
          defaultAccent={accent}
          metal={metal}
          style={{ minHeight: '100%', padding: '24px' }}
        >
          <Story />
        </AcheryProvider>
      )
    }) satisfies Decorator,
  ],
  parameters: {
    themes: {
      themeOverride: {
        light: { name: 'Light', class: '', color: '#fbf8f0' },
        dark: { name: 'Dark', class: '', color: '#14130f' },
      },
    },
    layout: 'fullscreen',
  },
}

export default preview

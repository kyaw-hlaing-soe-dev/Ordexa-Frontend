import { readdirSync } from 'node:fs'
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const featureModules = readdirSync(new URL('./src/features/', import.meta.url), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

const backendRestriction = {
  group: ['*backend*', '@prisma/client'],
  message: 'Backend source code must not be imported into the frontend.',
}

const httpClientRestriction = {
  group: ['@/shared/api/client', '**/api/client', '**/api/client.*'],
  message: 'Components and pages must not call apiClient directly; use feature api/ and hooks/.',
}

const mockImportRestriction = {
  group: ['../mocks/*', '../mocks/**'],
  message:
    'Components and pages must not import mocks directly; route demo data through api/ or services/.',
}

const appLayerPatterns = [
  {
    group: ['@/features/*/*', '@/features/*/**'],
    message: 'App layer must import features through their public index.ts (@/features/<feature>).',
  },
  backendRestriction,
]

const sharedLayerPatterns = [
  {
    group: ['@/features', '@/features/*', '../features/*', '../../features/*'],
    message: 'Shared layer must never import feature modules.',
  },
  {
    group: ['@/app', '@/app/*', '../app/*', '../../app/*'],
    message: 'Shared layer must never import the app layer.',
  },
  {
    group: ['@/locales', '@/locales/**', '@/i18n', '@/i18n/**', '**/locales/**', '**/i18n'],
    message: 'Shared layer must never import locale bundles directly.',
  },
  backendRestriction,
]

const featureBoundaryConfigs = featureModules.flatMap((currentFeature) => {
  const otherFeaturePatterns = featureModules
    .filter((feature) => feature !== currentFeature)
    .flatMap((feature) => [
      `@/features/${feature}/*`,
      `@/features/${feature}/**`,
      `../${feature}/*`,
      `../${feature}/**`,
    ])

  const basePatterns = [
    {
      group: ['@/app', '@/app/*'],
      message: 'Features must not import from the app layer.',
    },
    {
      group: otherFeaturePatterns,
      message: 'Cross-feature imports must use the feature public index.ts (@/features/<feature>).',
    },
    backendRestriction,
  ]

  return [
    {
      files: [`src/features/${currentFeature}/**/*.{ts,tsx}`],
      rules: {
        'no-restricted-imports': ['error', { patterns: basePatterns }],
      },
    },
    {
      files: [
        `src/features/${currentFeature}/components/**/*.{ts,tsx}`,
        `src/features/${currentFeature}/pages/**/*.{ts,tsx}`,
      ],
      rules: {
        'no-restricted-imports': [
          'error',
          { patterns: [...basePatterns, httpClientRestriction, mockImportRestriction] },
        ],
      },
    },
  ]
})

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    'playwright-report',
    'test-results',
    'src/shared/api/generated',
    'context',
  ]),
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettier,
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      'no-restricted-imports': ['error', { patterns: [backendRestriction] }],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: appLayerPatterns }],
    },
  },
  {
    files: ['src/app/**/components/**/*.{ts,tsx}', 'src/app/**/pages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...appLayerPatterns, httpClientRestriction] },
      ],
    },
  },
  ...featureBoundaryConfigs,
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: sharedLayerPatterns }],
    },
  },
  {
    files: ['src/shared/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...sharedLayerPatterns, httpClientRestriction] },
      ],
    },
  },
  {
    files: ['src/shared/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['src/{locales,i18n}/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '@/features', '@/features/*', '@/shared', '@/shared/*'],
              message: 'Locales must stay independent from app, features, and shared layers.',
            },
            backendRestriction,
          ],
        },
      ],
    },
  },
])

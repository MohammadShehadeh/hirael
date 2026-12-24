import { fixupConfigRules } from '@eslint/compat';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import tsParser from '@typescript-eslint/parser';
import { plugin as shadcn } from '@shadcn/lint';
import stylistic from '@stylistic/eslint-plugin';
import vitest from '@vitest/eslint-plugin';

// Entrance animations aren't a restyle; the grammar can't classify them (and reads `fill-mode-*` as a colour).
const RESTYLE_ALLOW = [
  'layout',
  'animate-in',
  'animate-out',
  'animate-none',
  'fade-in',
  'fade-in-*',
  'fade-out',
  'fade-out-*',
  'slide-in-from-*',
  'slide-out-to-*',
  'zoom-in',
  'zoom-in-*',
  'zoom-out',
  'zoom-out-*',
  'fill-mode-*',
  'duration-*',
  'delay-*',
  'ease-*',
];

// Field is the parent the rule would move the gap to, so its spacing is allowed.
// A Command hosted in a popover sits flush (`p-0`), as in shadcn's own combobox.
const LAYOUT_SLOTS = [
  { pattern: '^Field(Group|Set|Content)?$', allow: ['layout', 'spacing'] },
  { pattern: '^PopoverContent$', allow: ['layout', 'spacing'] },
];

// These opt out with 'use no memo' (TanStack Table getters read stale under the compiler), so they memoize by hand.
const NO_MEMO_FILES = [
  'registry/hirael/bases/*/components/data-table/**',
  'registry/hirael/bases/*/components/virtual-list.tsx',
  'registry/hirael/bases/*/examples/data-table-demo.tsx',
];

const NO_HAND_MEMO = [
  {
    selector: "ImportDeclaration[source.value='react'] > ImportSpecifier[imported.name=/^(useMemo|useCallback|memo)$/]",
    message: 'The React Compiler memoizes for you. Write the plain value or function.',
  },
  {
    selector: "MemberExpression[object.name='React'][property.name=/^(useMemo|useCallback|memo)$/]",
    message: 'The React Compiler memoizes for you. Write the plain value or function.',
  },
];

const INLINE_TYPE = ':matches(ObjectPattern, Identifier) > TSTypeAnnotation > TSTypeLiteral';
const NO_INLINE_PARAM_TYPE = {
  selector: `:function > ${INLINE_TYPE}, :function > AssignmentPattern > ${INLINE_TYPE}`,
  message: 'Declare the shape as a named interface above, then reference it.',
};

const eslintConfig = [
  { ignores: ['.next/**', 'out/**', 'public/r/**'] },
  // eslint-plugin-react (inside eslint-config-next) still calls context APIs ESLint 10 removed.
  ...fixupConfigRules([...nextCoreWebVitals, ...nextTypescript]),
  {
    rules: {
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/refs': 'error',
      // Automatic JSX runtime: JSX doesn't read `React`, so an unused `import * as React` should be reported.
      'react/jsx-uses-react': 'off',
      // A one-line if takes no braces; a body on the next line always does, and an if/else chain matches.
      curly: ['error', 'multi-line', 'consistent'],
    },
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true }, jsxPragma: null },
    },
    plugins: { shadcn },
    settings: {
      // components.json names one ui alias; discovery must cover both bases.
      shadcn: {
        ui: ['@/registry/hirael/bases/radix/ui', '@/registry/hirael/bases/base/ui'],
        componentImports: ['^@/registry/hirael/bases/(radix|base)/components(/|$)'],
      },
    },
    rules: {
      'shadcn/no-restyle': ['error', { allow: RESTYLE_ALLOW, contracts: LAYOUT_SLOTS }],
      'shadcn/no-raw-colors': 'error',
    },
  },
  {
    // Behaviour-only parts ship no classes, and Base UI attributes the `render` element's classes to them.
    // That element is the consumer's own button or link, which the Radix tree passes through `asChild` unchecked.
    files: ['registry/hirael/bases/base/**/*.{ts,tsx}'],
    rules: {
      'shadcn/no-restyle': [
        'error',
        {
          allow: RESTYLE_ALLOW,
          contracts: [
            ...LAYOUT_SLOTS,
            {
              pattern:
                '^(Collapsible(Trigger|Content)?|TooltipTrigger|DropdownMenuTrigger|DrawerClose|SheetClose|LightboxTrigger)$',
              allow: ['spacing', 'color', 'typography', 'shape', 'effects', 'motion', ...RESTYLE_ALLOW],
            },
          ],
        },
      ],
    },
  },
  {
    // Showcase-only density: flush palette and nav sheets, a dense API table. Registry items get no such allowance.
    files: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
    rules: {
      'shadcn/no-restyle': [
        'error',
        {
          allow: RESTYLE_ALLOW,
          contracts: [
            ...LAYOUT_SLOTS,
            { pattern: '^(Dialog|Sheet)Content$', allow: ['layout', 'spacing'] },
            { pattern: '^Sheet(Header|Footer)$', allow: ['layout', 'spacing'] },
            { pattern: '^Table(Head|Cell)$', allow: ['layout', 'spacing'] },
          ],
        },
      ],
    },
  },
  {
    // Registry source is the design system and styles its own slots.
    files: ['registry/hirael/bases/*/ui/**', 'registry/hirael/bases/*/components/**'],
    rules: {
      'shadcn/no-restyle': 'off',
    },
  },
  {
    // ui/ mirrors shadcn verbatim, unused imports and the carousel's effect included.
    files: ['registry/hirael/bases/*/ui/**'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    // The React Compiler memoizes everything it compiles. ui/ and the highlighter hook mirror shadcn verbatim, and
    // 'use no memo' files opt out.
    files: ['**/*.{ts,tsx}'],
    ignores: ['registry/hirael/bases/*/ui/**', 'registry/hirael/hooks/use-highlighted-code.ts', ...NO_MEMO_FILES],
    rules: {
      'no-restricted-syntax': ['error', ...NO_HAND_MEMO, NO_INLINE_PARAM_TYPE],
    },
  },
  {
    // A later `no-restricted-syntax` replaces the list instead of adding to it, so these files name their own.
    files: [...NO_MEMO_FILES, 'registry/hirael/hooks/use-highlighted-code.ts'],
    rules: {
      'no-restricted-syntax': ['error', NO_INLINE_PARAM_TYPE],
    },
  },
  {
    // ImageResponse renders favicons without the stylesheet, so theme variables don't resolve there.
    files: ['app/icon.tsx', 'app/apple-icon.tsx', 'app/pwa-icon/route.tsx'],
    rules: {
      'shadcn/no-raw-colors': 'off',
    },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    ...vitest.configs.recommended,
    rules: {
      ...vitest.configs.recommended.rules,
      // Titles read as a spec: it('should commit a tag on Enter').
      'vitest/valid-title': ['error', { mustMatch: { it: ['^should ', 'Test titles start with "should "'] } }],
    },
  },
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    // ui/ mirrors shadcn verbatim; keep it diffable against upstream.
    ignores: ['registry/hirael/bases/*/ui/**'],
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/padding-line-between-statements': ['error', { blankLine: 'always', prev: '*', next: 'return' }],
      // A file reads top to bottom: private pieces sit above what uses them, and the export list comes last.
      '@typescript-eslint/no-use-before-define': ['error', { ignoreTypeReferences: false }],
      // One decision per expression. A chain becomes guard returns, a lookup map or a small component.
      'no-nested-ternary': 'error',
      'no-else-return': ['error', { allowElseIf: false }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none', ignoreRestSiblings: true },
      ],
    },
  },
  {
    // Mutual recursion has no order to follow: a list renders items, and an item renders a nested list.
    files: [
      'registry/hirael/bases/*/components/toc.tsx',
      'registry/hirael/bases/*/blocks/app-shell-06/app-shell-06.tsx',
    ],
    rules: {
      '@typescript-eslint/no-use-before-define': 'off',
    },
  },
];

export default eslintConfig;

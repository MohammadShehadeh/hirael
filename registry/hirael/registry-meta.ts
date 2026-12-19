export type ComponentCategory =
  | 'inputs'
  | 'pickers'
  | 'files'
  | 'data'
  | 'display'
  | 'animation'
  | 'navigation'
  | 'ai'
  | 'utilities'
  | 'blocks'
  | 'templates';

export type BlockKind =
  | 'hero'
  | 'feature'
  | 'process'
  | 'pricing'
  | 'comparison'
  | 'team'
  | 'stats'
  | 'testimonial'
  | 'cta'
  | 'newsletter'
  | 'faq'
  | 'login'
  | 'header'
  | 'footer'
  | 'not-found'
  | 'logo-cloud'
  | 'contact'
  | 'careers'
  | 'blog'
  | 'ecommerce'
  | 'booking'
  | 'profile'
  | 'dashboard'
  | 'integrations'
  | 'image-gallery'
  | 'app-shell'
  | 'cloud'
  | 'saas'
  | 'ai'
  | 'widgets'
  | 'changelog'
  | 'page-header'
  | 'empty-state'
  | 'search'
  | 'survey'
  | 'charts'
  | 'bento'
  | 'chat'
  | 'location'
  | 'menu'
  | 'help-center'
  | 'legal'
  | 'invoice'
  | 'inbox';

export type RegistryFileType =
  | 'registry:ui'
  | 'registry:block'
  | 'registry:component'
  | 'registry:lib'
  | 'registry:hook'
  | 'registry:page'
  | 'registry:file';

/** One source file an item ships, in the shadcn registry-item `files[]` shape. */
export interface RegistryFileMeta {
  /** Base-relative source path, e.g. `components/multi-select.tsx`. */
  path: string;
  /** Install path in the consumer project. Required for blocks and templates; UI files default to `components/ui/<basename>`. */
  target?: string;
  /** Registry file type. Defaults to the item's type when omitted. */
  type?: RegistryFileType;
}

/** registry-item `cssVars`: `light` lands in `:root`, `dark` in `.dark`. */
export interface RegistryCssVars {
  theme?: Record<string, string>;
  light?: Record<string, string>;
  dark?: Record<string, string>;
}

export interface RegistryEntryMeta {
  name: string;
  title: string;
  description: string;
  category: ComponentCategory;
  files?: RegistryFileMeta[];
  installSlug?: string;
  registryDependencies?: string[];
  dependencies?: string[];
  blockKind?: BlockKind;
  blockTagline?: string;
  /** Descriptive name for a block titled by its number ("Hero 03"); search indexes it. */
  subtitle?: string;
  cssVars?: RegistryCssVars;
  /** Post-install note the shadcn CLI prints, for setup beyond the auto-installed `dependencies`. */
  docs?: string;
}

/** Shipped as `cssVars` so a cloud component installed on its own still gets the status tokens. */
export const STATUS_CSS_VARS: RegistryCssVars = {
  light: {
    success: 'oklch(0.527 0.154 150.069)',
    warning: 'oklch(0.555 0.163 48.998)',
    info: 'oklch(0.55 0.2 260)',
  },
  dark: {
    success: 'oklch(0.696 0.17 162.48)',
    warning: 'oklch(0.769 0.188 70.08)',
    info: 'oklch(0.62 0.19 260)',
  },
};

export const REGISTRY: RegistryEntryMeta[] = [
  {
    name: 'multi-select',
    title: 'Multi Select',
    description:
      'Chip-based multi-select with command-palette dropdown, search, select-all and a loading state. Compound and single-prop APIs.',
    category: 'inputs',
    files: [{ path: 'components/multi-select.tsx' }],
    registryDependencies: ['popover', 'command', 'badge', 'spinner', 'input-group', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'number-range',
    title: 'Number Range',
    description:
      'Two-thumb slider paired with synced number inputs. Min/max/step, currency or unit formatting, keyboard-first.',
    category: 'inputs',
    files: [{ path: 'components/number-range.tsx' }],
    registryDependencies: ['slider', 'input-group', 'use-controllable-state'],
    dependencies: [],
  },
  {
    name: 'event-calendar',
    title: 'Event Calendar',
    description:
      'Month and week calendar for events. Drag an event to another day, or to another time in week view, and it keeps its length. Prev, next and today buttons, a view toggle, a "more" link on full days, and click handlers for events and empty slots.',
    category: 'pickers',
    files: [{ path: 'components/event-calendar.tsx' }],
    registryDependencies: ['button', 'segmented-control', 'use-controllable-state'],
    dependencies: ['@dnd-kit/core', 'date-fns', 'lucide-react'],
  },
  {
    name: 'year-picker',
    title: 'Year Picker',
    description: 'Decade-grid year picker with keyboard nav, min/max bounds, single or range mode.',
    category: 'pickers',
    files: [{ path: 'components/year-picker.tsx' }],
    registryDependencies: ['button', 'popover', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'tag-input',
    title: 'Tag Input',
    description: 'Chip input with paste-to-split, dedupe, validation hook and max tags.',
    category: 'inputs',
    files: [{ path: 'components/tag-input.tsx' }],
    registryDependencies: ['badge', 'compose-refs', 'input-group', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'duration-input',
    title: 'Duration Input',
    description:
      'Segmented duration field over days, hours, minutes and seconds. Digits auto-advance, arrows step, and the value stays a plain number of seconds.',
    category: 'inputs',
    files: [{ path: 'components/duration-input.tsx' }],
    registryDependencies: ['input-group', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'number-field',
    title: 'Number Field',
    description:
      'Number input with step buttons, arrow-key and hold-to-repeat stepping, min and max, and Intl formatting for currency, percent or units. Submits the raw number.',
    category: 'inputs',
    files: [{ path: 'components/number-field.tsx' }],
    registryDependencies: ['input-group', 'compose-refs', 'use-controllable-state'],
    dependencies: ['@internationalized/number', 'lucide-react'],
  },
  {
    name: 'segmented-control',
    title: 'Segmented Control',
    description:
      'Single-choice control with a sliding thumb. Keyboard works like a radio group and mirrors in RTL. Two sizes, icons, disabled options and a full-width mode.',
    category: 'inputs',
    files: [{ path: 'components/segmented-control.tsx' }],
    registryDependencies: ['compose-refs', 'use-controllable-state'],
    dependencies: ['radix-ui'],
  },

  {
    name: 'autocomplete',
    title: 'Autocomplete',
    description:
      'A free-text input with suggestions from a local list or an async search, with optional inline completion, groups and recent entries. The value is whatever you type.',
    category: 'inputs',
    files: [{ path: 'components/autocomplete.tsx' }],
    registryDependencies: ['input-group', 'combobox', 'compose-refs', 'spinner', 'use-controllable-state'],
    dependencies: ['@base-ui/react'],
  },
  {
    name: 'checkbox-group',
    title: 'Checkbox Group',
    description:
      'A group of checkboxes with a select-all parent, nested groups, min and max limits, and an optional search that narrows the list.',
    category: 'inputs',
    files: [{ path: 'components/checkbox-group.tsx' }],
    registryDependencies: ['checkbox', 'input-group', 'label', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },

  {
    name: 'lazy-select',
    title: 'Lazy Select',
    description:
      'Autocomplete single-select that defers loading until open and pages through results on scroll. Debounced server-side search with a pluggable lazy paginator hook.',
    category: 'inputs',
    files: [{ path: 'components/lazy-select.tsx' }],
    registryDependencies: ['popover', 'command', 'spinner', 'button', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'password-input',
    title: 'Password Input',
    description: 'Password field with a show/hide toggle and an optional pluggable strength meter.',
    category: 'inputs',
    files: [{ path: 'components/password-input.tsx' }],
    registryDependencies: ['input-group', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'currency-input',
    title: 'Currency Input',
    description: 'Locale-aware grouping with currency-symbol prefix and configurable decimal precision.',
    category: 'inputs',
    files: [{ path: 'components/currency-input.tsx' }],
    registryDependencies: ['input-group', 'use-controllable-state'],
    dependencies: [],
  },
  {
    name: 'phone-input',
    title: 'Phone Input',
    description: 'Phone number field with a country dial-code picker and E.164 output from libphonenumber-js.',
    category: 'inputs',
    files: [{ path: 'components/phone-input.tsx' }],
    registryDependencies: ['input-group', 'popover', 'command', 'country-select'],
    dependencies: ['libphonenumber-js', 'lucide-react'],
  },
  {
    name: 'file-dropzone',
    title: 'File Dropzone',
    description:
      'Drag-and-drop or click upload zone on react-dropzone, with a file list, type and size validation, and readable rejection messages.',
    category: 'files',
    files: [{ path: 'components/file-dropzone.tsx' }],
    registryDependencies: ['button', 'format-bytes', 'use-controllable-state'],
    dependencies: ['lucide-react', 'react-dropzone'],
  },
  {
    name: 'rating',
    title: 'Rating',
    description: 'Star rating with hover preview, half-star precision, read-only mode and sm / md / lg sizes.',
    category: 'inputs',
    files: [{ path: 'components/rating.tsx' }],
    registryDependencies: ['use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'timeline',
    title: 'Timeline',
    description:
      'Vertical event timeline with default or icon dots, tone variants and labelled time / title / description parts.',
    category: 'data',
    files: [{ path: 'components/timeline.tsx' }],
    registryDependencies: [],
    dependencies: ['class-variance-authority'],
  },
  {
    name: 'kbd-button',
    title: 'Kbd Button',
    description:
      "A pressable 3D keycap with hover lift and a pressed state, for shortcut legends and keyboard-driven UIs. Pairs with shadcn's Kbd and KbdGroup for inline shortcuts and chords.",
    category: 'display',
    files: [{ path: 'components/kbd-button.tsx' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'callout',
    title: 'Callout',
    description:
      'MDX-style admonition with neutral / info / success / warning / destructive variants, CalloutTitle and CalloutDescription parts, and an optional icon override. Ships --info / --success / --warning theme tokens.',
    category: 'display',
    files: [{ path: 'components/callout.tsx' }],
    registryDependencies: [],
    dependencies: ['lucide-react', 'class-variance-authority'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'scroll-progress',
    title: 'Scroll Progress',
    description: 'Fixed reading progress bar. Tracks document scroll by default or a scoped container ref.',
    category: 'display',
    files: [{ path: 'components/scroll-progress.tsx' }],
    registryDependencies: ['compose-refs'],
    dependencies: [],
  },
  {
    name: 'hero-01',
    title: 'Hero 01',
    subtitle: 'Beam Shader Hero',
    description:
      'Full-bleed hero card over an animated light-beam shader, with a glass pill nav, a trust badge, a serif headline, dual CTA and a three-stat footer.',
    blockTagline: 'Beam shader, glass nav, stat footer',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-01/hero-01.tsx',
        target: 'components/blocks/hero-01.tsx',
      },
      {
        path: 'blocks/hero-01/hero-01-backdrop.tsx',
        target: 'components/blocks/hero-01-backdrop.tsx',
      },
    ],
    registryDependencies: ['button', 'use-reduced-motion'],
    dependencies: ['shaders', 'lucide-react'],
  },
  {
    name: 'hero-02',
    title: 'Hero 02',
    subtitle: 'Gradient Stripe Hero',
    description:
      'Centered hero over animated gradient bars, with a release pill, a serif headline with an underlined accent, dual CTA and a wordmark strip.',
    blockTagline: 'Stripe shader, release pill, wordmark strip',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-02/hero-02.tsx',
        target: 'components/blocks/hero-02.tsx',
      },
      {
        path: 'blocks/hero-02/hero-02-backdrop.tsx',
        target: 'components/blocks/hero-02-backdrop.tsx',
      },
    ],
    registryDependencies: ['button', 'use-reduced-motion'],
    dependencies: ['shaders', 'lucide-react'],
  },
  {
    name: 'hero-03',
    title: 'Hero 03',
    subtitle: 'Hero with Logo Cloud',
    description:
      'Editorial centered hero on a faded grid, with a serif headline, sub-copy, dual CTA and a logo cloud of customer wordmarks.',
    blockTagline: 'Editorial, grid backdrop, logo cloud',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-03/hero-03.tsx',
        target: 'components/blocks/hero-03.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'hero-04',
    title: 'Hero 04',
    subtitle: 'Image Banner Hero',
    description:
      'Full-bleed image-banner hero with a dark scrim, a slim nav, a serif headline and dual CTA aligned to the bottom.',
    blockTagline: 'Image banner, scrim, bottom-aligned',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-04/hero-04.tsx',
        target: 'components/blocks/hero-04.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'hero-05',
    title: 'Hero 05',
    subtitle: 'Aurora Shader Hero',
    description:
      'Full-bleed hero card over an animated aurora shader, with a pill nav, a live status pill, a serif headline, dual CTA and an avatar social-proof row.',
    blockTagline: 'Aurora shader, glass nav, social proof',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-05/hero-05.tsx',
        target: 'components/blocks/hero-05.tsx',
      },
      {
        path: 'blocks/hero-05/hero-05-backdrop.tsx',
        target: 'components/blocks/hero-05-backdrop.tsx',
      },
    ],
    registryDependencies: ['button', 'use-reduced-motion'],
    dependencies: ['shaders', 'lucide-react'],
  },
  {
    name: 'feature-01',
    title: 'Feature 01',
    subtitle: 'Alternating Feature Rows',
    description:
      'One bordered card of stacked stripes: a centered intro, three alternating rows pairing an indexed layer with a small deploys, previews or release-rules mockup, then a three-column primitives row and a pair of link calls to action.',
    blockTagline: 'Stacked stripes, 3 layer mockups, link CTAs',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-01/feature-01.tsx',
        target: 'components/blocks/feature-01.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'feature-02',
    title: 'Feature 02',
    subtitle: 'Indexed Feature List',
    description:
      'Centered header above a six-item list of what every catalog item includes, laid out on hairline rows with a tabular index kicker.',
    blockTagline: 'What you get, 6 items, index kicker',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-02/feature-02.tsx',
        target: 'components/blocks/feature-02.tsx',
      },
    ],
    registryDependencies: [],
  },
  {
    name: 'pricing-01',
    title: 'Pricing 01',
    subtitle: 'Three Tier Pricing',
    description:
      'Three-tier card row with a monthly/yearly toggle that swaps each price and billing note, a featured middle plan, feature checklist and CTA.',
    blockTagline: 'Billing toggle, 3 tiers, featured plan',
    category: 'blocks',
    blockKind: 'pricing',
    files: [
      {
        path: 'blocks/pricing-01/pricing-01.tsx',
        target: 'components/blocks/pricing-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'card', 'separator', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'pricing-02',
    title: 'Pricing 02',
    subtitle: 'Pricing Comparison Table',
    description:
      'Plan comparison table with grouped feature rows and a per-plan CTA in the header; on small screens a plan picker shows one plan column at a time.',
    blockTagline: 'Comparison table, grouped rows, mobile plan picker',
    category: 'blocks',
    blockKind: 'pricing',
    files: [
      {
        path: 'blocks/pricing-02/pricing-02.tsx',
        target: 'components/blocks/pricing-02.tsx',
      },
    ],
    registryDependencies: ['button', 'table', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'pricing-03',
    title: 'Pricing 03',
    subtitle: 'Animated Pricing Cards',
    description:
      'Three-tier card row with a monthly/yearly billing toggle that tweens the price, a featured plan, per-plan icon, feature checklist and CTA.',
    blockTagline: 'Billing toggle, animated price, featured plan',
    category: 'blocks',
    blockKind: 'pricing',
    files: [
      {
        path: 'blocks/pricing-03/pricing-03.tsx',
        target: 'components/blocks/pricing-03.tsx',
      },
    ],
    registryDependencies: ['animated-number', 'badge', 'button', 'card', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'testimonial-01',
    title: 'Testimonial 01',
    subtitle: 'Single Quote Testimonial',
    description:
      'Centered single quote with stylized open-mark, author block (avatar, name, role, company) and a muted wordmark row below.',
    blockTagline: 'Single quote, author block, wordmark row',
    category: 'blocks',
    blockKind: 'testimonial',
    files: [
      {
        path: 'blocks/testimonial-01/testimonial-01.tsx',
        target: 'components/blocks/testimonial-01.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'testimonial-02',
    title: 'Testimonial 02',
    subtitle: 'Masonry Testimonial Wall',
    description: 'Masonry quote grid (CSS columns) with ~6 bordered quote cards of varying length and author rows.',
    blockTagline: 'Masonry grid, 6 quotes, varied length',
    category: 'blocks',
    blockKind: 'testimonial',
    files: [
      {
        path: 'blocks/testimonial-02/testimonial-02.tsx',
        target: 'components/blocks/testimonial-02.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'cta-01',
    title: 'CTA 01',
    subtitle: 'Split Install CTA',
    description:
      'Framed CTA card with headline and sub-copy on the left, and an install command with a copy button above a browse button on the right.',
    blockTagline: 'Framed, split layout, copyable install',
    category: 'blocks',
    blockKind: 'cta',
    files: [
      {
        path: 'blocks/cta-01/cta-01.tsx',
        target: 'components/blocks/cta-01.tsx',
      },
    ],
    registryDependencies: ['button', 'copy-button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'cta-02',
    title: 'CTA 02',
    subtitle: 'Centered Install CTA',
    description:
      'Full-bleed centered CTA with framing top/bottom rules, highlight underlay on the key word, and an install command with a copy button.',
    blockTagline: 'Centered, highlight underlay, install command',
    category: 'blocks',
    blockKind: 'cta',
    files: [
      {
        path: 'blocks/cta-02/cta-02.tsx',
        target: 'components/blocks/cta-02.tsx',
      },
    ],
    registryDependencies: ['button', 'copy-button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'cta-03',
    title: 'CTA 03',
    subtitle: 'Dithered Shader CTA',
    description:
      'Full-bleed CTA card with an animated dithered shader backdrop, an eyebrow pill, a serif headline and a pill action button.',
    blockTagline: 'Centered, dithered backdrop, serif headline',
    category: 'blocks',
    blockKind: 'cta',
    files: [
      {
        path: 'blocks/cta-03/cta-03.tsx',
        target: 'components/blocks/cta-03.tsx',
      },
      {
        path: 'blocks/cta-03/cta-03-backdrop.tsx',
        target: 'components/blocks/cta-03-backdrop.tsx',
      },
    ],
    registryDependencies: ['button', 'use-reduced-motion'],
    dependencies: ['shaders', 'lucide-react'],
  },
  {
    name: 'faq-01',
    title: 'FAQ 01',
    subtitle: 'Sticky Numbered FAQ',
    description:
      'Two-column FAQ: sticky heading and a hairline help note on the start side, numbered accordion on the end side.',
    blockTagline: 'Sticky split, numbered, help note',
    category: 'blocks',
    blockKind: 'faq',
    files: [
      {
        path: 'blocks/faq-01/faq-01.tsx',
        target: 'components/blocks/faq-01.tsx',
      },
    ],
    registryDependencies: ['accordion', 'button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'faq-02',
    title: 'FAQ 02',
    subtitle: 'Two-Column FAQ Grid',
    description: 'Centered heading with two-column accordion grid below. Each row tagged with a Qn index.',
    blockTagline: 'Centered, two-column grid, Qn-indexed',
    category: 'blocks',
    blockKind: 'faq',
    files: [
      {
        path: 'blocks/faq-02/faq-02.tsx',
        target: 'components/blocks/faq-02.tsx',
      },
    ],
    registryDependencies: ['accordion'],
    dependencies: [],
  },
  {
    name: 'faq-03',
    title: 'FAQ 03',
    subtitle: 'Searchable FAQ',
    description:
      'Searchable FAQ with category tabs, a live-filtered accordion, an empty state for missed queries and a support CTA strip.',
    blockTagline: 'Search, category tabs, empty state',
    category: 'blocks',
    blockKind: 'faq',
    files: [
      {
        path: 'blocks/faq-03/faq-03.tsx',
        target: 'components/blocks/faq-03.tsx',
      },
    ],
    registryDependencies: ['accordion', 'button', 'empty', 'input-group', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'faq-04',
    title: 'FAQ 04',
    subtitle: 'Grouped Topics FAQ',
    description:
      'Framed single-column FAQ with side rules, a centered display header with a topic jump nav, five topic groups each pairing a heading with its own accordion, and a support footer line.',
    blockTagline: 'Framed column, topic jump nav, grouped accordions',
    category: 'blocks',
    blockKind: 'faq',
    files: [
      {
        path: 'blocks/faq-04/faq-04.tsx',
        target: 'components/blocks/faq-04.tsx',
      },
    ],
    registryDependencies: ['accordion'],
    dependencies: [],
  },
  {
    name: 'login-01',
    title: 'Login 01',
    subtitle: 'Login Card',
    description:
      'Centered sign-in: logo and heading above a card with email, password and an inline forgot-password link, a passkey option, an alert for failed attempts and a create-account line below.',
    blockTagline: 'Centered card, passkey, inline errors',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/login-01/login-01.tsx',
        target: 'components/blocks/login-01.tsx',
      },
    ],
    registryDependencies: ['alert', 'button', 'card', 'field', 'input', 'password-input', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'login-02',
    title: 'Login 02',
    subtitle: 'Login with Testimonial',
    description:
      'Split login with a testimonial pane. The form leads with Google and GitHub, then email and password with an inline forgot link and an alert for failed attempts. The pane holds a quote and two results over a world map drawn in the foreground token.',
    blockTagline: 'Split, providers first, testimonial pane',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/login-02/login-02.tsx',
        target: 'components/blocks/login-02.tsx',
      },
    ],
    registryDependencies: ['alert', 'button', 'field', 'input', 'password-input', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'login-03',
    title: 'Login 03',
    subtitle: 'Split GitHub Login',
    description:
      'Split-screen sign-in: a decorative animated-paths aside with a brand mark and a short quote, paired with a clean GitHub-only sign-in pane. A back-to-home link, mobile-collapsing layout, and token-based radial glows behind the form.',
    blockTagline: 'Split layout, animated paths, GitHub sign-in',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/login-03/login-03.tsx',
        target: 'components/blocks/login-03.tsx',
      },
    ],
    registryDependencies: ['button', 'spinner'],
    dependencies: ['lucide-react', 'motion'],
  },
  {
    name: 'login-04',
    title: 'Login 04',
    subtitle: 'Two-Step Login',
    description:
      'Identifier-first sign-in in one wide card: heading on one side, fields on the other. Email first, then password, with an account chip to switch back and a hidden username field so password managers fill the right account.',
    blockTagline: 'Email first, then password, wide card',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/login-04/login-04.tsx',
        target: 'components/blocks/login-04.tsx',
      },
    ],
    registryDependencies: ['button', 'card', 'field', 'input', 'password-input', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'login-05',
    title: 'Login 05',
    subtitle: 'Social Login',
    description:
      'Provider-first sign-in: stacked Continue with GitHub, Google and Apple buttons, plus email and passkey options. Email sends a magic link and swaps to a check-your-email state.',
    blockTagline: 'Stacked providers, magic link, passkey',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/login-05/login-05.tsx',
        target: 'components/blocks/login-05.tsx',
      },
    ],
    registryDependencies: ['button', 'field', 'input', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'signup-01',
    title: 'Sign Up 01',
    subtitle: 'Sign Up Card',
    description:
      'Centered signup card: GitHub and Google first, then name, email and a password with a strength meter and hint. Terms sit under the card as plain text, and submitting swaps to a check-your-email state.',
    blockTagline: 'Providers first, strength meter, verify state',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/signup-01/signup-01.tsx',
        target: 'components/blocks/signup-01.tsx',
      },
    ],
    registryDependencies: ['button', 'card', 'field', 'input', 'password-input', 'spinner'],
  },
  {
    name: 'forgot-password-01',
    title: 'Forgot Password 01',
    subtitle: 'Forgot Password Card',
    description:
      'Centered reset request: one email field with inline validation, then a check-your-email state that echoes the address, links back to sign in and offers a resend.',
    blockTagline: 'Email field, sent state, resend link',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/forgot-password-01/forgot-password-01.tsx',
        target: 'components/blocks/forgot-password-01.tsx',
      },
    ],
    registryDependencies: ['button', 'card', 'field', 'input', 'spinner'],
  },
  {
    name: 'otp-verify-01',
    title: 'OTP Verify 01',
    subtitle: 'OTP Verification Card',
    description:
      'Centered verification card built on InputOTP: six slots that fit a phone screen, paste support, auto-verify on the last digit, a 30s resend countdown and a verified state.',
    blockTagline: 'Six-digit code, 30s resend, verified state',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/otp-verify-01/otp-verify-01.tsx',
        target: 'components/blocks/otp-verify-01.tsx',
      },
    ],
    registryDependencies: ['button', 'card', 'field', 'input-otp', 'spinner'],
  },
  {
    name: 'two-factor-setup-01',
    title: 'Two-Factor Setup 01',
    subtitle: 'Two-Factor Setup',
    description:
      'Three-step 2FA enrollment card: scan a real otpauth QR or copy the key, confirm a six-digit code, then save recovery codes with copy, download and a checkbox-gated finish. Ships composable parts.',
    blockTagline: 'QR + secret, six-digit verify, recovery codes',
    category: 'blocks',
    blockKind: 'login',
    files: [
      {
        path: 'blocks/two-factor-setup-01/two-factor-setup-01.tsx',
        target: 'components/blocks/two-factor-setup-01.tsx',
      },
    ],
    registryDependencies: [
      'button',
      'checkbox',
      'copy-button',
      'field',
      'input-otp',
      'qr-code',
      'spinner',
      'use-controllable-state',
    ],
    dependencies: ['lucide-react'],
  },
  {
    name: 'header-01',
    title: 'Header 01',
    subtitle: 'Sticky Blur Header',
    description:
      'Sticky top nav with brand monogram, centered anchor links, dual auth CTAs and a slide-down mobile menu.',
    blockTagline: 'Sticky, backdrop blur, mobile menu',
    category: 'blocks',
    blockKind: 'header',
    files: [
      {
        path: 'blocks/header-01/header-01.tsx',
        target: 'components/blocks/header-01.tsx',
      },
    ],
    registryDependencies: ['button', 'dropdown-menu', 'drawer'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'header-02',
    title: 'Header 02',
    subtitle: 'Shrinking Pill Header',
    description:
      'Floating nav that runs full width at the top of the page and shrinks into a blurred pill once you scroll past 100px, with a spring-animated width change. Links share a sliding hover highlight; on mobile a toggle opens an animated dropdown menu. Ships composable parts and a scroll-container prop for embedded layouts.',
    blockTagline: 'Shrinks on scroll, sliding hover pill, mobile dropdown',
    category: 'blocks',
    blockKind: 'header',
    files: [
      {
        path: 'blocks/header-02/header-02.tsx',
        target: 'components/blocks/header-02.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react', 'motion'],
  },
  {
    name: 'header-03',
    title: 'Header 03',
    subtitle: 'Mega Menu Header',
    description:
      'Sticky marketing header with Product, Solutions and Resources mega menus, each a two-column link list beside a featured entry, plain Pricing and Docs links, and a side sheet with collapsible groups on small screens.',
    blockTagline: 'Mega menu, Featured entry, Mobile sheet',
    category: 'blocks',
    blockKind: 'header',
    files: [
      {
        path: 'blocks/header-03/header-03.tsx',
        target: 'components/blocks/header-03.tsx',
      },
    ],
    registryDependencies: ['accordion', 'button', 'navigation-menu', 'sheet'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'header-04',
    title: 'Header 04',
    subtitle: 'Fullscreen Menu Header',
    description:
      'Minimal bar with a Menu button that opens a full-height sheet: large numbered links that rise in one after another, beside contact details and social links.',
    blockTagline: 'Full-height menu, numbered links, staggered entrance',
    category: 'blocks',
    blockKind: 'header',
    files: [
      {
        path: 'blocks/header-04/header-04.tsx',
        target: 'components/blocks/header-04.tsx',
      },
    ],
    registryDependencies: ['button', 'sheet'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'footer-01',
    title: 'Footer 01',
    subtitle: 'Four Column Footer',
    description:
      'Brand + tagline column alongside Product / Company / Resources link columns, with a copyright row and social icons below a thin rule.',
    blockTagline: '4 columns, social row, copyright',
    category: 'blocks',
    blockKind: 'footer',
    files: [
      {
        path: 'blocks/footer-01/footer-01.tsx',
        target: 'components/blocks/footer-01.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'not-found-01',
    title: 'Not Found 01',
    subtitle: '404 with Suggestions',
    description:
      "Centered 404 with mono eyebrow, display headline, paired CTAs and a 'try one of these' suggested-routes list.",
    blockTagline: 'Centered, paired CTAs, route suggestions',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/not-found-01/not-found-01.tsx',
        target: 'components/blocks/not-found-01.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'month-picker',
    title: 'Month Picker',
    description: '4×3 month grid with year stepper, keyboard nav, min/max bounds, single or range mode.',
    category: 'pickers',
    files: [{ path: 'components/month-picker.tsx' }],
    registryDependencies: ['button', 'popover', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'time-picker',
    title: 'Time Picker',
    description: 'Hour, minute and optional second scroll columns with 12/24h modes, step intervals and keyboard nav.',
    category: 'pickers',
    files: [{ path: 'components/time-picker.tsx' }],
    registryDependencies: ['button', 'popover', 'tabs', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'color-picker',
    title: 'Color Picker',
    description:
      'Color picker on react-colorful with HEX / RGB / HSL inputs (colord), an eyedropper where supported, and recent swatches.',
    category: 'pickers',
    files: [{ path: 'components/color-picker.tsx' }],
    registryDependencies: ['button', 'input', 'popover', 'tabs', 'use-controllable-state'],
    dependencies: ['colord', 'lucide-react', 'react-colorful'],
  },
  {
    name: 'avatar-stack',
    title: 'Avatar Stack',
    description:
      'Overlapping avatar group with size (sm/md/lg) and spacing (tight/normal/loose) variants, image or fallback support, numeric overflow chip, and asChild on items/overflow so each avatar can render as a link or button.',
    category: 'data',
    files: [{ path: 'components/avatar-stack.tsx' }],
    registryDependencies: ['avatar'],
    dependencies: ['@radix-ui/react-slot', 'class-variance-authority'],
  },
  {
    name: 'announcement-bar',
    title: 'Announcement Bar',
    description:
      'Top-of-page banner with default / primary / muted tones, optional dismiss button and localStorage persistence.',
    category: 'display',
    files: [{ path: 'components/announcement-bar.tsx' }],
    registryDependencies: ['button'],
    dependencies: ['lucide-react', 'class-variance-authority'],
  },
  {
    name: 'logo-cloud-01',
    title: 'Logo Cloud 01',
    subtitle: 'Logo Grid with Stats',
    description:
      'Centered eyebrow + headline above a 6-column bordered wordmark grid, with stat strip and case-study link below.',
    blockTagline: 'Bordered grid, 12 wordmarks, stat strip',
    category: 'blocks',
    blockKind: 'logo-cloud',
    files: [
      {
        path: 'blocks/logo-cloud-01/logo-cloud-01.tsx',
        target: 'components/blocks/logo-cloud-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'logo-cloud-02',
    title: 'Logo Cloud 02',
    subtitle: 'Marquee Logo Cloud',
    description:
      'Two full-bleed marquee rows of wordmarks running in opposite directions, edges faded into the page, each row holding still on hover.',
    blockTagline: 'Two marquee rows, opposite directions, pauses on hover',
    category: 'blocks',
    blockKind: 'logo-cloud',
    files: [
      {
        path: 'blocks/logo-cloud-02/logo-cloud-02.tsx',
        target: 'components/blocks/logo-cloud-02.tsx',
      },
    ],
    registryDependencies: ['marquee'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'logo-cloud-03',
    title: 'Logo Cloud 03',
    subtitle: 'Logo Strip with Quote',
    description:
      'Quiet single-row wordmark strip that brightens on hover, a rule, then a pull quote with an avatar and attribution.',
    blockTagline: 'Single row, muted wordmarks, pull quote',
    category: 'blocks',
    blockKind: 'logo-cloud',
    files: [
      {
        path: 'blocks/logo-cloud-03/logo-cloud-03.tsx',
        target: 'components/blocks/logo-cloud-03.tsx',
      },
    ],
    registryDependencies: ['avatar', 'separator'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'logo-cloud-04',
    title: 'Logo Cloud 04',
    subtitle: 'Logo Tabs with Metrics',
    description:
      'Six customer wordmarks as tabs, each opening a proof panel with a metric, a short quote and a story link. It advances on its own, pauses on hover or focus, and stops once you pick one.',
    blockTagline: 'Wordmark tabs, Proof metric, Auto-advance',
    category: 'blocks',
    blockKind: 'logo-cloud',
    files: [
      {
        path: 'blocks/logo-cloud-04/logo-cloud-04.tsx',
        target: 'components/blocks/logo-cloud-04.tsx',
      },
    ],
    registryDependencies: ['button', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'contact-01',
    title: 'Contact 01',
    subtitle: 'Contact Form',
    description:
      'Production contact form with controlled state, inline validation, character counter, topic select, consent checkbox and a pending/sent state machine. Channel list and remote-location note alongside.',
    blockTagline: 'Validated form, pending, sent state',
    category: 'blocks',
    blockKind: 'contact',
    files: [
      {
        path: 'blocks/contact-01/contact-01.tsx',
        target: 'components/blocks/contact-01.tsx',
      },
    ],
    registryDependencies: [
      'button',
      'card',
      'checkbox',
      'field',
      'input',
      'select',
      'separator',
      'textarea',
      'spinner',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'blog-01',
    title: 'Blog 01',
    subtitle: 'Featured Post Blog Grid',
    description:
      'Editorial blog index with a featured post on top and a 4-column grid of post cards underneath. Built on Card and Badge.',
    blockTagline: 'Featured post, 4-up Card grid',
    category: 'blocks',
    blockKind: 'blog',
    files: [
      {
        path: 'blocks/blog-01/blog-01.tsx',
        target: 'components/blocks/blog-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'card', 'separator', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'blog-02',
    title: 'Blog 02',
    subtitle: 'Filterable Blog List',
    description:
      'Editorial post index as dated rows with a thumbnail that surfaces on hover, category tabs with counts that filter the list, and an empty state for a category with nothing in it yet.',
    blockTagline: 'Dated rows, Category filter, Hover thumbnails',
    category: 'blocks',
    blockKind: 'blog',
    files: [
      {
        path: 'blocks/blog-02/blog-02.tsx',
        target: 'components/blocks/blog-02.tsx',
      },
    ],
    registryDependencies: ['button', 'empty', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'blog-03',
    title: 'Blog 03',
    subtitle: 'Article Page',
    description:
      'Blog post layout with a category and reading time, an author row with a copy-link button, body copy with a pull quote, a numbered list and a results strip, a feedback prompt and related posts.',
    blockTagline: 'Article layout, copy link, feedback, related posts',
    category: 'blocks',
    blockKind: 'blog',
    files: [
      {
        path: 'blocks/blog-03/blog-03.tsx',
        target: 'components/blocks/blog-03.tsx',
      },
    ],
    registryDependencies: ['avatar', 'badge', 'button', 'copy-button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'ecommerce-01',
    title: 'Ecommerce 01',
    subtitle: 'Product Grid',
    description:
      'Product grid with category filter pills, sale and new badges, wishlist toggles, star ratings, compare-at pricing and add-to-cart buttons that update a live cart count.',
    blockTagline: 'Product grid, filter pills, cart count',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-01/ecommerce-01.tsx',
        target: 'components/blocks/ecommerce-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'rating'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'ecommerce-02',
    title: 'Ecommerce 02',
    subtitle: 'Shopping Cart',
    description:
      'Shopping cart with capped quantity steppers, animated line-item removal, promo-code validation, a free-shipping threshold, live totals, a checkout that confirms with an order number, and an empty-cart state.',
    blockTagline: 'Cart rows, promo code, live totals',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-02/ecommerce-02.tsx',
        target: 'components/blocks/ecommerce-02.tsx',
      },
    ],
    registryDependencies: ['button', 'card', 'empty', 'input-group', 'separator', 'spinner'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'ecommerce-03',
    title: 'Ecommerce 03',
    subtitle: 'Product Detail Page',
    description:
      'Product detail page with a thumbnail gallery, colour swatches, a size grid that knows what is sold out in each colour, a stock-capped quantity stepper, add to cart, and details in an accordion.',
    blockTagline: 'Gallery, Stock-aware sizes, Add to cart',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-03/ecommerce-03.tsx',
        target: 'components/blocks/ecommerce-03.tsx',
      },
    ],
    registryDependencies: [
      'accordion',
      'badge',
      'breadcrumb',
      'button',
      'input-group',
      'radio-group',
      'rating',
      'toggle-group',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'ecommerce-04',
    title: 'Ecommerce 04',
    subtitle: 'Product Filter Sidebar',
    description:
      'Category page with a sticky filter sidebar (category counts that react to the other filters, price range, colour, stock, rating), removable filter chips, sorting, an empty state, and a filter sheet on small screens.',
    blockTagline: 'Live counts, Filter chips, Mobile sheet',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-04/ecommerce-04.tsx',
        target: 'components/blocks/ecommerce-04.tsx',
      },
    ],
    registryDependencies: [
      'badge',
      'button',
      'checkbox',
      'empty',
      'field',
      'radio-group',
      'rating',
      'select',
      'sheet',
      'slider',
      'switch',
      'toggle-group',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'ecommerce-05',
    title: 'Ecommerce 05',
    subtitle: 'One-Page Checkout',
    description:
      'One-page checkout with contact, a shipping address that follows the country, delivery options with arrival dates, a card field with brand detection, an optional billing address, a discount code, live totals with tax, and an order confirmation.',
    blockTagline: 'Address by country, Delivery dates, Live totals',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-05/ecommerce-05.tsx',
        target: 'components/blocks/ecommerce-05.tsx',
      },
    ],
    registryDependencies: [
      'address-input',
      'badge',
      'button',
      'checkbox',
      'credit-card-input',
      'field',
      'input',
      'input-group',
      'radio-group',
      'separator',
      'spinner',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'ecommerce-06',
    title: 'Ecommerce 06',
    subtitle: 'Product Reviews',
    description:
      'Product reviews with an average and a star breakdown that filters the list, sorting, helpful votes that count once per person, paging, and a write-a-review dialog that adds the review and updates the totals.',
    blockTagline: 'Star filter, Helpful votes, Write a review',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-06/ecommerce-06.tsx',
        target: 'components/blocks/ecommerce-06.tsx',
      },
    ],
    registryDependencies: ['button', 'checkbox', 'dialog', 'field', 'input', 'rating', 'select', 'textarea'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'ecommerce-07',
    title: 'Ecommerce 07',
    subtitle: 'Product Quick View',
    description:
      'Product grid with a quick-view dialog: colour swatches, sizes that know what is sold out in each colour, a stock-capped quantity, add to bag with a live count, and arrows to browse the next product without closing.',
    blockTagline: 'Quick view, Stock-aware sizes, Browse in dialog',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-07/ecommerce-07.tsx',
        target: 'components/blocks/ecommerce-07.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'dialog', 'input-group', 'radio-group', 'rating', 'toggle-group'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'ecommerce-08',
    title: 'Ecommerce 08',
    subtitle: 'Order Tracking',
    description:
      'An order tracking page: a five-stage progress bar, the courier’s event timeline, a tracking number to copy, delivery instructions you can edit in place, text updates to switch on, and the items with what was paid.',
    blockTagline: 'Delivery progress, Event timeline, Delivery notes',
    category: 'blocks',
    blockKind: 'ecommerce',
    files: [
      {
        path: 'blocks/ecommerce-08/ecommerce-08.tsx',
        target: 'components/blocks/ecommerce-08.tsx',
      },
    ],
    registryDependencies: ['button', 'copy-button', 'label', 'separator', 'switch', 'textarea', 'timeline'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'invoice-01',
    title: 'Invoice 01',
    subtitle: 'Payable Invoice',
    description:
      'An invoice whose numbers add up: line items, a discount, tax on what is left and the total. Mark it paid or undo it, send a reminder, copy the payment link, and print it to a clean page with the buttons hidden.',
    blockTagline: 'Line items, Paid status, Print layout',
    category: 'blocks',
    blockKind: 'invoice',
    files: [
      {
        path: 'blocks/invoice-01/invoice-01.tsx',
        target: 'components/blocks/invoice-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'copy-button', 'separator', 'table'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'inbox-01',
    title: 'Inbox 01',
    subtitle: 'Mail Inbox',
    description:
      'A three-pane mail inbox: folders with unread counts, a list you can search, and a reading pane with star, archive, delete and a reply box. Archive and delete can be undone, and on phones the list and the message take turns.',
    blockTagline: 'Folders, Reading pane, Undo',
    category: 'blocks',
    blockKind: 'inbox',
    files: [
      {
        path: 'blocks/inbox-01/inbox-01.tsx',
        target: 'components/blocks/inbox-01.tsx',
      },
    ],
    registryDependencies: ['avatar', 'button', 'input-group', 'textarea'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'location-01',
    title: 'Location 01',
    subtitle: 'Store Locator',
    description:
      'A store locator: search by city or address beside a map with a pin for each place. Open or closed comes from each store’s hours in its own time zone, Open now filters the list, and the chosen store shows directions and a phone link.',
    blockTagline: 'Map pins, Open now, Directions',
    category: 'blocks',
    blockKind: 'location',
    files: [
      {
        path: 'blocks/location-01/location-01.tsx',
        target: 'components/blocks/location-01.tsx',
      },
    ],
    registryDependencies: ['button', 'input-group', 'label', 'location-picker', 'switch'],
    dependencies: ['lucide-react', 'maplibre-gl'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'menu-01',
    title: 'Menu 01',
    subtitle: 'Restaurant Menu',
    description:
      'A restaurant menu with course links that follow your scroll, dietary filters, prices and dietary tags. Add dishes as you read and the order panel keeps a running total with service, ready to place for pickup.',
    blockTagline: 'Course links, Dietary filters, Running total',
    category: 'blocks',
    blockKind: 'menu',
    files: [
      {
        path: 'blocks/menu-01/menu-01.tsx',
        target: 'components/blocks/menu-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'separator', 'toggle'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'help-center-01',
    title: 'Help Center 01',
    subtitle: 'Help Center Home',
    description:
      'A help center home page: a search that filters articles as you type and highlights the match, topic cards with article counts, a contact card for when nothing helps, and popular questions in an accordion.',
    blockTagline: 'Article search, Topics, Popular questions',
    category: 'blocks',
    blockKind: 'help-center',
    files: [
      {
        path: 'blocks/help-center-01/help-center-01.tsx',
        target: 'components/blocks/help-center-01.tsx',
      },
    ],
    registryDependencies: ['accordion', 'button', 'input-group'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'legal-01',
    title: 'Legal 01',
    subtitle: 'Terms of Service',
    description:
      'A terms of service page: the short version in plain words up top, numbered sections, a table of contents that follows your scroll, the last-updated date, and a print button.',
    blockTagline: 'Plain summary, Section contents, Print',
    category: 'blocks',
    blockKind: 'legal',
    files: [
      {
        path: 'blocks/legal-01/legal-01.tsx',
        target: 'components/blocks/legal-01.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'agent-run-01',
    title: 'Agent Run 01',
    subtitle: 'Agent Run Trace',
    description:
      'An AI agent run laid out as a trace: each thinking step and tool call on a shared timeline, with total time, tokens and cost. Select a step for its input and output. The run pauses before sending email until you allow or deny it, and the answer changes with your choice.',
    blockTagline: 'Step timeline, Tool approval, Token cost',
    category: 'blocks',
    blockKind: 'ai',
    files: [
      {
        path: 'blocks/agent-run-01/agent-run-01.tsx',
        target: 'components/blocks/agent-run-01.tsx',
      },
    ],
    registryDependencies: ['button', 'tool-call'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'booking-01',
    title: 'Booking 01',
    subtitle: 'Session Booking Flow',
    description:
      'A three-step booking flow: pick a session, then a day and a free start time, then your details. The summary follows each choice, the form checks the name and email and focuses the first problem, and the confirmation offers a calendar invite to download.',
    blockTagline: 'Session picker, Time slots, Calendar invite',
    category: 'blocks',
    blockKind: 'booking',
    files: [
      {
        path: 'blocks/booking-01/booking-01.tsx',
        target: 'components/blocks/booking-01.tsx',
      },
    ],
    registryDependencies: ['button', 'field', 'input', 'radio-group', 'textarea', 'time-slot-picker'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'profile-01',
    title: 'Profile 01',
    subtitle: 'User Profile Page',
    description:
      'A profile page with a cover, avatar, bio, location and links, a Follow button that updates the follower count, a copy-link button and a Message action. Tabs hold pinned projects with a year of contributions as a heatmap, a project list you can search, and an activity timeline.',
    blockTagline: 'Follow, Contribution graph, Project search',
    category: 'blocks',
    blockKind: 'profile',
    files: [
      {
        path: 'blocks/profile-01/profile-01.tsx',
        target: 'components/blocks/profile-01.tsx',
      },
    ],
    registryDependencies: ['avatar', 'button', 'calendar-heatmap', 'input-group', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'comparison-05',
    title: 'Comparison 05',
    subtitle: 'Benchmark Bar Chart',
    description:
      'Benchmark section that compares build times with three alternatives as horizontal bars. A toggle switches between full build, incremental build and test suite, the bars resize to the new times, and the headline works out how many times faster you are than the next best. A disclosure explains the method.',
    blockTagline: 'Metric toggle, Animated bars, Speedup headline',
    category: 'blocks',
    blockKind: 'comparison',
    files: [
      {
        path: 'blocks/comparison-05/comparison-05.tsx',
        target: 'components/blocks/comparison-05.tsx',
      },
    ],
    registryDependencies: ['toggle-group'],
  },
  {
    name: 'dashboard-01',
    title: 'Dashboard 01',
    subtitle: 'Operations Dashboard',
    description:
      'Operations dashboard with a Tabs date-range switcher (1d / 7d / 30d / 90d), a 4-up metric strip, a weekly bar chart and a recent-activity feed. Every metric declares which direction is good news, so falling churn reads green; each chart bucket is a focusable control, so the numbers reach the keyboard as well as the mouse.',
    blockTagline: 'Tabs range, intent-aware deltas, keyboard chart',
    category: 'blocks',
    blockKind: 'dashboard',
    files: [
      {
        path: 'blocks/dashboard-01/dashboard-01.tsx',
        target: 'components/blocks/dashboard-01.tsx',
      },
    ],
    registryDependencies: ['avatar', 'button', 'card', 'select', 'separator', 'tabs', 'tooltip'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'dashboard-02',
    title: 'Dashboard 02',
    subtitle: 'Analytics Dashboard',
    description:
      'Analytics dashboard with a date-range select, four sparkline KPI tiles, a layered two-series area chart and top-pages and channel-share side cards. Deltas carry their own unit (percent vs percentage points) and the direction that counts as good, and the area chart ships a screen-reader data table of the same numbers.',
    blockTagline: 'Area chart, sparkline KPIs, sr data table',
    category: 'blocks',
    blockKind: 'dashboard',
    files: [
      {
        path: 'blocks/dashboard-02/dashboard-02.tsx',
        target: 'components/blocks/dashboard-02.tsx',
      },
    ],
    registryDependencies: ['button', 'card', 'select', 'separator', 'sparkline'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'dashboard-03',
    title: 'Dashboard 03',
    subtitle: 'Revenue Dashboard',
    description:
      'Revenue dashboard with a month stepper, a plan-mix donut and legend, an invoice status list and a paginated transactions list. Amounts are numbers formatted through Intl, and every colour comes from a lookup keyed by plan or status, so no Tailwind class is stored in the data.',
    blockTagline: 'Donut plan mix, real pagination, month stepper',
    category: 'blocks',
    blockKind: 'dashboard',
    files: [
      {
        path: 'blocks/dashboard-03/dashboard-03.tsx',
        target: 'components/blocks/dashboard-03.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'card', 'separator'],
    dependencies: ['class-variance-authority', 'lucide-react'],
  },
  {
    name: 'dashboard-04',
    title: 'Dashboard 04',
    subtitle: 'Commerce Dashboard',
    description:
      'Commerce operations dashboard in a card-in-card style: four inset stat tiles, a Today band pairing an hourly two-series revenue chart with ad-budget and peak-hours cards, and a week-in-review band driven by a range select. The budget bar is a real progressbar, both charts ship a screen-reader data table, and each panel only shows an action when it has one.',
    blockTagline: 'Inset stat tiles, progressbar budget, sr tables',
    category: 'blocks',
    blockKind: 'dashboard',
    files: [
      {
        path: 'blocks/dashboard-04/dashboard-04.tsx',
        target: 'components/blocks/dashboard-04.tsx',
      },
    ],
    registryDependencies: ['button', 'card', 'select', 'sparkline'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'dashboard-05',
    title: 'Dashboard 05',
    subtitle: 'Observability Dashboard',
    description:
      'Observability dashboard composed as one bordered lattice: greeting strip with range select, four sparkline KPI cells, cache and duration chart cells, an AI-insight callout, a P50/P95/P99 latency distribution measured against a stated target, and an active-deployments list. The deployment taking traffic is marked in the primary color and its pulse respects prefers-reduced-motion.',
    blockTagline: 'Bordered lattice, live accent, latency targets',
    category: 'blocks',
    blockKind: 'dashboard',
    files: [
      {
        path: 'blocks/dashboard-05/dashboard-05.tsx',
        target: 'components/blocks/dashboard-05.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'select', 'sparkline'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-01',
    title: 'Integrations 01',
    subtitle: 'Hub and Spoke Integrations',
    description:
      'Two-column integrations section with copy and a linked integration list on the left, and an orbit diagram (central hub with 6 spokes) on the right that highlights the spoke you hover.',
    blockTagline: 'Hub & spoke, 6 spokes, linked hover',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-01/integrations-01.tsx',
        target: 'components/blocks/integrations-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-02',
    title: 'Integrations 02',
    subtitle: 'Integrations Card Grid',
    description:
      'Filterable connector grid: a category toggle group above a card grid, where each card connects or disconnects with a pending state and a running connected count.',
    blockTagline: 'Card grid, category filter, connected state',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-02/integrations-02.tsx',
        target: 'components/blocks/integrations-02.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'toggle-group', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-03',
    title: 'Integrations 03',
    subtitle: 'Integrations with Request Form',
    description:
      'Two-column integrations page: a sticky intro with a request-an-integration popover form beside a ruled list of linked connectors and their status.',
    blockTagline: 'Sticky intro, linked rows, request form',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-03/integrations-03.tsx',
        target: 'components/blocks/integrations-03.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'field', 'input', 'popover', 'separator', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-04',
    title: 'Integrations 04',
    subtitle: 'Centered Hub Integrations',
    description:
      'Centered integrations section: heading and copy above a hub with 6 named tool tiles on straight spokes, with pulses travelling in and out along each line.',
    blockTagline: 'Centered hub, 6 spokes, travelling pulses',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-04/integrations-04.tsx',
        target: 'components/blocks/integrations-04.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-05',
    title: 'Integrations 05',
    subtitle: 'Two-Way Sync Integrations',
    description:
      'Centered integrations section with three named source tools on one side and three targets on the other, joined to a central hub by curved paths that carry travelling pulses.',
    blockTagline: 'Curved pipeline, sources to targets, pulses',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-05/integrations-05.tsx',
        target: 'components/blocks/integrations-05.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-06',
    title: 'Integrations 06',
    subtitle: 'Floating Tiles Integrations',
    description:
      'Centered integrations section with a row of tool tiles hung on a shallow arc over a faded grid, each named with its category and lifting on hover.',
    blockTagline: 'Arced tile row, faded grid, hover lift',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-06/integrations-06.tsx',
        target: 'components/blocks/integrations-06.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-07',
    title: 'Integrations 07',
    subtitle: 'Featured Tool Integrations',
    description:
      'Two-column integrations section with copy and a call to action beside a 3 by 3 grid of named tool tiles. The featured tool cycles on its own, pauses on hover and focus, can be picked directly, and shows what it syncs in a card below.',
    blockTagline: 'Copy + 3x3 grid, cycling featured tile',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-07/integrations-07.tsx',
        target: 'components/blocks/integrations-07.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'integrations-08',
    title: 'Integrations 08',
    subtitle: 'Logo Row Integrations',
    description:
      'Minimal integrations section: a short heading, a row of named tool pills with a count of the rest, and a link to the full list.',
    blockTagline: 'Heading, one icon row, link',
    category: 'blocks',
    blockKind: 'integrations',
    files: [
      {
        path: 'blocks/integrations-08/integrations-08.tsx',
        target: 'components/blocks/integrations-08.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'image-gallery-01',
    title: 'Image Gallery 01',
    subtitle: 'Masonry Photo Gallery',
    description:
      'Studio-style masonry gallery with a Tabs category filter showing counts, photo tiles in varied aspect ratios that open in a lightbox with thumbnails, and an empty state for categories with no work yet.',
    blockTagline: 'Tabs filter, masonry, lightbox',
    category: 'blocks',
    blockKind: 'image-gallery',
    files: [
      {
        path: 'blocks/image-gallery-01/image-gallery-01.tsx',
        target: 'components/blocks/image-gallery-01.tsx',
      },
    ],
    registryDependencies: ['button', 'empty', 'lightbox', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'image-gallery-02',
    title: 'Image Gallery 02',
    subtitle: 'Layout Switch Gallery',
    description:
      'Photo grid with a Grid and Rows layout switch, captions on hover or focus, and a lightbox with thumbnails that opens at the chosen photo and returns focus to it on close.',
    blockTagline: 'Layout switch, Hover captions, Lightbox',
    category: 'blocks',
    blockKind: 'image-gallery',
    files: [
      {
        path: 'blocks/image-gallery-02/image-gallery-02.tsx',
        target: 'components/blocks/image-gallery-02.tsx',
      },
    ],
    registryDependencies: ['lightbox', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'image-gallery-03',
    title: 'Image Gallery 03',
    subtitle: 'Featured Image with Filmstrip',
    description:
      'One large photo with its caption and a position counter above a strip of thumbnails. Previous and next buttons, the thumbnails and the arrow keys all change the photo.',
    blockTagline: 'Large photo, thumbnail strip, arrow keys',
    category: 'blocks',
    blockKind: 'image-gallery',
    files: [
      {
        path: 'blocks/image-gallery-03/image-gallery-03.tsx',
        target: 'components/blocks/image-gallery-03.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'app-shell-01',
    title: 'App Shell 01',
    subtitle: 'Sidebar Admin Shell',
    description:
      'Drop-in admin shell built on the shadcn Sidebar primitive: collapsible icon rail with nav badges and an account menu in the footer, sticky topbar with breadcrumb and a ⌘K search that really focuses, plus an accounts table that filters live and sorts by any column with aria-sort.',
    blockTagline: 'Collapsible Sidebar, ⌘K search, sortable table',
    category: 'blocks',
    blockKind: 'app-shell',
    files: [
      {
        path: 'blocks/app-shell-01/app-shell-01.tsx',
        target: 'components/blocks/app-shell-01.tsx',
      },
    ],
    registryDependencies: [
      'badge',
      'button',
      'card',
      'direction',
      'dropdown-menu',
      'empty',
      'input-group',
      'kbd',
      'separator',
      'sidebar',
      'table',
    ],
    dependencies: ['lucide-react'],
  },
  {
    name: 'app-shell-02',
    title: 'App Shell 02',
    subtitle: 'Top Nav Settings Shell',
    description:
      'Sidebar-free admin shell with a sticky top bar over a working settings screen: vertical tabs with roving keyboard focus, a header search that filters every section and counts matches per tab, and rows that actually do their thing (inline edit, copy to clipboard, or a switch) with a live save status.',
    blockTagline: 'Top nav, vertical tabs, settings that save',
    category: 'blocks',
    blockKind: 'app-shell',
    files: [
      {
        path: 'blocks/app-shell-02/app-shell-02.tsx',
        target: 'components/blocks/app-shell-02.tsx',
      },
    ],
    registryDependencies: [
      'badge',
      'button',
      'copy-button',
      'dropdown-menu',
      'empty',
      'inline-edit',
      'input-group',
      'separator',
      'switch',
      'tabs',
    ],
    dependencies: ['lucide-react'],
  },
  {
    name: 'app-shell-03',
    title: 'App Shell 03',
    subtitle: 'Inbox App Shell',
    description:
      'Split-pane inbox shell: icon rail with unread indicator, a searchable conversation listbox you can walk with the arrow keys, and a reading pane where star, archive and delete all work, with undo. Collapses to one pane on phones with a back button, and the composer sends on ⌘+Enter so Enter still makes a new line.',
    blockTagline: 'Icon rail, arrow-key inbox, reading pane',
    category: 'blocks',
    blockKind: 'app-shell',
    files: [
      {
        path: 'blocks/app-shell-03/app-shell-03.tsx',
        target: 'components/blocks/app-shell-03.tsx',
      },
    ],
    registryDependencies: [
      'badge',
      'button',
      'empty',
      'input-group',
      'separator',
      'tabs',
      'textarea',
      'tooltip',
      'direction',
    ],
    dependencies: ['lucide-react'],
  },
  {
    name: 'app-shell-04',
    title: 'App Shell 04',
    subtitle: 'Workspace Sidebar Shell',
    description:
      'Starter shell on the shadcn Sidebar primitive (inset variant): a workspace switcher that switches, a ⌘K field that filters the nav, icon-collapsible items with tooltips, an inset header with an account menu and notification count, and a campaign board overview with a stat row and four stage columns.',
    blockTagline: 'Inset Sidebar, ⌘K nav filter, campaign board',
    category: 'blocks',
    blockKind: 'app-shell',
    files: [
      {
        path: 'blocks/app-shell-04/app-shell-04.tsx',
        target: 'components/blocks/app-shell-04.tsx',
      },
    ],
    registryDependencies: ['button', 'direction', 'dropdown-menu', 'input-group', 'kbd', 'separator', 'sidebar'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'copy-button',
    title: 'Copy Button',
    description:
      'Click-to-copy button with copied feedback, icon-only or labelled, ghost / outline variants and a non-secure-context clipboard fallback.',
    category: 'display',
    files: [{ path: 'components/copy-button.tsx' }],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'icon-stack',
    title: 'Icon Stack',
    description:
      'Isometric stack of plates with an icon skewed onto the front face, for feature headers and empty states. Layer count is a prop, and the plates take their color from the surrounding text.',
    category: 'display',
    files: [{ path: 'components/icon-stack.tsx' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'marquee',
    title: 'Marquee',
    description:
      'Infinite scrolling row or column for logos and testimonials, with pause-on-hover, reverse and vertical modes. Keyframes ship inline, zero config.',
    category: 'display',
    files: [{ path: 'components/marquee.tsx' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'tree-view',
    title: 'Tree View',
    description:
      'Collapsible nested tree for file explorers and hierarchical data, with auto folder/file icons, depth indentation, selection and keyboard focus.',
    category: 'data',
    files: [{ path: 'components/tree-view.tsx' }],
    registryDependencies: ['collapsible', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'animated-number',
    title: 'Animated Number',
    description:
      'Count-up number that tweens to its target with easing, Intl formatting (currency, compact, percent), prefix/suffix and reduced-motion support.',
    category: 'data',
    files: [{ path: 'components/animated-number.tsx' }],
    registryDependencies: ['use-reduced-motion'],
    dependencies: [],
  },
  {
    name: 'stepper',
    title: 'Stepper',
    description:
      'Multi-step progress indicator with horizontal and vertical orientation, completed / active / inactive states, clickable steps and a compound API.',
    category: 'navigation',
    files: [{ path: 'components/stepper.tsx' }],
    registryDependencies: ['use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'sortable',
    title: 'Sortable',
    description:
      'Drag-to-reorder list on dnd-kit: pointer and keyboard sorting, handle or whole-item dragging, and controls inside items that stay clickable.',
    category: 'data',
    files: [{ path: 'components/sortable.tsx' }],
    registryDependencies: ['use-controllable-state'],
    dependencies: ['@dnd-kit/core', '@dnd-kit/sortable', '@dnd-kit/utilities', 'lucide-react'],
  },
  {
    name: 'date-picker',
    title: 'Date Picker',
    description:
      'Single-date picker: a trigger that formats the date, opening shadcn Calendar in a popover. Takes react-day-picker matchers for bounds and disabled days.',
    category: 'pickers',
    files: [{ path: 'components/date-picker.tsx' }],
    registryDependencies: ['calendar', 'popover', 'button', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'date-range-picker',
    title: 'Date Range Picker',
    description:
      'Range picker on shadcn Calendar: preset column, one or two months, and react-day-picker matchers for bounds and disabled days.',
    category: 'pickers',
    files: [{ path: 'components/date-range-picker.tsx' }],
    registryDependencies: ['button', 'calendar', 'popover', 'use-controllable-state'],
    dependencies: ['lucide-react', 'react-day-picker'],
  },
  {
    name: 'mention-input',
    title: 'Mention Input',
    description:
      '@-mention textarea with caret-anchored autocomplete, highlighted mention chips, async search and multiple trigger characters.',
    category: 'inputs',
    files: [{ path: 'components/mention-input.tsx' }],
    registryDependencies: ['spinner', 'compose-refs', 'use-controllable-state'],
    dependencies: [],
  },
  {
    name: 'rich-text-editor',
    title: 'Rich Text Editor',
    description:
      'Tiptap editor with a formatting toolbar (headings, lists, links, highlight, alignment) and a hover bubble to edit or unlink links inline. Outputs HTML, controlled or uncontrolled, with composable parts.',
    category: 'inputs',
    files: [{ path: 'components/rich-text-editor.tsx' }],
    registryDependencies: ['button', 'input', 'popover', 'separator', 'skeleton', 'toggle', 'tooltip'],
    dependencies: [
      '@tiptap/react',
      '@tiptap/pm',
      '@tiptap/core',
      '@tiptap/starter-kit',
      '@tiptap/extension-text-align',
      '@tiptap/extension-highlight',
      '@tiptap/extension-placeholder',
      'lucide-react',
    ],
    docs: "Pulls in Tiptap's editor engine (seven @tiptap/* packages), so expect a heavier bundle than the other input components.",
  },
  {
    name: 'inline-edit',
    title: 'Inline Edit',
    description:
      'Click-to-edit text with preview, validation, async submit and confirm/cancel controls. Input and textarea modes.',
    category: 'inputs',
    files: [{ path: 'components/inline-edit.tsx' }],
    registryDependencies: ['button', 'input', 'spinner', 'textarea', 'compose-refs', 'use-controllable-state'],
    dependencies: ['@radix-ui/react-slot', 'lucide-react'],
  },
  {
    name: 'signature-pad',
    title: 'Signature Pad',
    description:
      'Signature capture on signature_pad: smooth ink, per-stroke undo, ink that follows the theme, and PNG/JPEG export via ref.',
    category: 'inputs',
    files: [{ path: 'components/signature-pad.tsx' }],
    registryDependencies: ['button'],
    dependencies: ['lucide-react', 'signature_pad'],
  },
  {
    name: 'image-cropper',
    title: 'Image Cropper',
    description:
      'Pan-and-zoom image cropper on react-easy-crop: rect or round mask, fixed aspect, zoom slider and canvas export via ref.',
    category: 'files',
    files: [{ path: 'components/image-cropper.tsx' }],
    registryDependencies: ['slider', 'use-controllable-state'],
    dependencies: ['react-easy-crop'],
  },
  {
    name: 'image-compare',
    title: 'Image Compare',
    description:
      'Before/after comparison slider with a draggable, keyboard-accessible divider, horizontal or vertical orientation and hover-follow mode.',
    category: 'display',
    files: [{ path: 'components/image-compare.tsx' }],
    registryDependencies: ['compose-refs'],
    dependencies: ['class-variance-authority', 'lucide-react'],
  },
  {
    name: 'lightbox',
    title: 'Lightbox',
    description:
      'Fullscreen image lightbox on Radix Dialog with gallery navigation, zoom and pan, swipe gestures, captions and a thumbnail strip.',
    category: 'display',
    files: [{ path: 'components/lightbox.tsx' }],
    registryDependencies: ['use-controllable-state'],
    dependencies: ['@radix-ui/react-dialog', 'lucide-react'],
  },
  {
    name: 'countdown-timer',
    title: 'Countdown Timer',
    description:
      'Count-down-to-date timer with boxed / inline / minimal variants, a useCountdown hook, digit animation and completion content.',
    category: 'data',
    files: [{ path: 'components/countdown-timer.tsx' }],
    registryDependencies: ['use-reduced-motion'],
    dependencies: [],
  },
  {
    name: 'relative-time',
    title: 'Relative Time',
    description:
      'Live "3 minutes ago" label on a semantic <time>, formatted with Intl for any locale. Every instance shares one timer per refresh rate, and old dates refresh hourly.',
    category: 'data',
    files: [{ path: 'components/relative-time.tsx' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'qr-code',
    title: 'QR Code',
    description:
      'QR code on uqr, rendered as crisp SVG, with L/M/Q/H error correction, quiet-zone control and custom colors.',
    category: 'display',
    files: [{ path: 'components/qr-code.tsx' }],
    registryDependencies: [],
    dependencies: ['uqr'],
  },
  {
    name: 'calendar-heatmap',
    title: 'Calendar Heatmap',
    description:
      'GitHub-style contribution heatmap with month and weekday labels, tooltips, configurable intensity scale and a legend.',
    category: 'data',
    files: [{ path: 'components/calendar-heatmap.tsx' }],
    registryDependencies: ['tooltip'],
    dependencies: ['date-fns'],
  },
  {
    name: 'code-block',
    title: 'Code Block',
    description:
      "shadcn's Code Block driven by props: pass the code and a language and get Shiki highlighting, a filename header, line numbers, marked and diff lines by number, copy, and a max height with show more.",
    category: 'display',
    files: [{ path: 'components/code-block.tsx' }],
    registryDependencies: ['badge', 'button', '@shadcn/code-block', 'use-highlighted-code'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'masonry',
    title: 'Masonry',
    description:
      'True masonry layout that balances children into the shortest column by measured height, order-preserving, responsive, dependency-free.',
    category: 'display',
    files: [{ path: 'components/masonry.tsx' }],
    registryDependencies: ['compose-refs'],
    dependencies: [],
  },
  {
    name: 'voice-recorder',
    title: 'Voice Recorder',
    description:
      'Records from the microphone with a live waveform and timer, stops on its own at a maximum length, then plays the clip back or discards it. Explains a blocked microphone or a browser that can’t record. useVoiceRecorder is exported for your own layout.',
    category: 'files',
    files: [{ path: 'components/voice-recorder.tsx' }],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'audio-player',
    title: 'Audio Player',
    description:
      'Composable audio player with play/pause, scrub-safe seek with buffered tint, skip, time readouts, volume and playback rate.',
    category: 'display',
    files: [{ path: 'components/audio-player.tsx' }],
    registryDependencies: ['button', 'slider'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'video-player',
    title: 'Video Player',
    description:
      'Composable video player with click or Space to play, scrub-safe seek with buffered tint, time readouts, volume, full screen, and controls that fade out while it plays.',
    category: 'display',
    files: [{ path: 'components/video-player.tsx' }],
    registryDependencies: ['button', 'slider'],
    dependencies: ['lucide-react', 'motion'],
  },
  {
    name: 'media-input',
    title: 'Media Input',
    description:
      'Local media file picker that previews via an object URL; empty-state prompt, replace and clear, size validation. Nothing leaves the browser.',
    category: 'files',
    files: [{ path: 'components/media-input.tsx' }],
    registryDependencies: ['button', 'format-bytes', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'tour',
    title: 'Tour',
    description:
      'Onboarding spotlight that dims the page around a target element and walks users through steps with a positioned coach-mark card.',
    category: 'navigation',
    files: [{ path: 'components/tour.tsx' }],
    registryDependencies: ['button', 'use-controllable-state'],
    dependencies: ['react-joyride'],
  },
  {
    name: 'activity-feed',
    title: 'Activity Feed',
    description:
      'Avatar-led event feed with a connecting rail, actor and action lines, timestamps, quoted bodies and date dividers. Ships composable parts.',
    blockTagline: 'Event feed, type filter, timestamps',
    category: 'blocks',
    blockKind: 'widgets',
    files: [
      {
        path: 'blocks/activity-feed/activity-feed.tsx',
        target: 'components/blocks/activity-feed.tsx',
      },
    ],
    registryDependencies: ['toggle-group', 'avatar'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'audit-log',
    title: 'Audit Log',
    description:
      'Compliance-style event log with expandable rows that reveal actor, action, status and request metadata. Composable disclosure parts.',
    blockTagline: 'Event log, expandable rows',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/audit-log/audit-log.tsx',
        target: 'components/blocks/audit-log.tsx',
      },
    ],
    registryDependencies: ['collapsible'],
    dependencies: ['lucide-react', 'class-variance-authority'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'blur-reveal',
    title: 'Blur Reveal',
    description:
      'Reveals content with a blur, fade and lift as it scrolls into view. Configurable delay, duration and threshold; respects reduced-motion.',
    category: 'animation',
    files: [{ path: 'components/blur-reveal.tsx' }],
    registryDependencies: ['reveal-observer'],
    dependencies: ['motion'],
  },
  {
    name: 'text-reveal',
    title: 'Text Reveal',
    description:
      'Staggered text entrance that masks and slides each word, character or line into place on scroll. Respects reduced-motion.',
    category: 'animation',
    files: [{ path: 'components/text-reveal.tsx' }],
    registryDependencies: ['reveal-observer'],
    dependencies: ['motion'],
  },
  {
    name: 'text-shimmer',
    title: 'Text Shimmer',
    description:
      'Text with a moving highlight for loading labels like "Thinking...". CSS only, follows the text colour, runs the other way in RTL and stays still when reduced motion is on.',
    category: 'animation',
    files: [{ path: 'components/text-shimmer.tsx' }],
  },

  {
    name: 'scroll-reveal',
    title: 'Scroll Reveal',
    description:
      'Fades and slides content in from any direction as it enters the viewport. Configurable distance, delay and replay; respects reduced-motion.',
    category: 'animation',
    files: [{ path: 'components/scroll-reveal.tsx' }],
    registryDependencies: ['reveal-observer'],
    dependencies: ['motion'],
  },
  {
    name: 'spotlight-card',
    title: 'Spotlight Card',
    description:
      'Card surface with a crisp spotlight that tracks the cursor and fades in on hover. Built on Cursor Glow and design tokens.',
    category: 'animation',
    files: [{ path: 'components/spotlight-card.tsx' }],
    registryDependencies: ['cursor-glow'],
    dependencies: [],
  },
  {
    name: 'magnetic-button',
    title: 'Magnetic Button',
    description:
      'Button that pulls toward the cursor and springs back on leave. Adjustable strength, asChild to wrap a link, respects reduced-motion.',
    category: 'animation',
    files: [{ path: 'components/magnetic-button.tsx' }],
    registryDependencies: ['button'],
    dependencies: ['@radix-ui/react-slot', 'motion'],
  },
  {
    name: 'cursor-glow',
    title: 'Cursor Glow',
    description:
      'Ambient glow layer that follows the pointer across its container and fades when it leaves. Drop it behind heroes, grids or feature panels.',
    category: 'animation',
    files: [{ path: 'components/cursor-glow.tsx' }],
    registryDependencies: [],
    dependencies: ['motion'],
  },
  {
    name: 'sparkles',
    title: 'Sparkles',
    description:
      'Canvas particle field that drifts and twinkles behind any container. Density scales with size, colors resolve from tokens, and it pauses offscreen and under reduced-motion. No dependencies.',
    category: 'animation',
    files: [{ path: 'components/sparkles.tsx' }],
    registryDependencies: ['compose-refs'],
    dependencies: [],
  },
  {
    name: 'tilt-card',
    title: 'Tilt Card',
    description:
      '3D pointer tilt with optional cursor-following glare and configurable max angle, scale and perspective. Respects reduced-motion.',
    category: 'animation',
    files: [{ path: 'components/tilt-card.tsx' }],
    registryDependencies: [],
    dependencies: ['motion'],
  },
  {
    name: 'morphing-dialog',
    title: 'Morphing Dialog',
    description:
      'A trigger card that morphs into a centered dialog via shared-layout animation, with focus trapping, scroll lock, Esc to close and reduced-motion support.',
    category: 'animation',
    files: [{ path: 'components/morphing-dialog.tsx' }],
    registryDependencies: ['button', 'use-controllable-state'],
    dependencies: ['@radix-ui/react-dialog', 'lucide-react', 'motion'],
  },
  {
    name: 'dock',
    title: 'Dock',
    description:
      'macOS-style dock with cursor magnification: icons scale and spring as the pointer passes, with hover and focus labels. Built on motion.',
    category: 'navigation',
    files: [{ path: 'components/dock.tsx' }],
    registryDependencies: ['compose-refs'],
    dependencies: ['motion'],
  },
  {
    name: 'floating-action-button',
    title: 'Floating Action Button',
    description:
      'Expanding speed-dial FAB: a primary trigger that rotates open to stagger a stack of secondary actions on any side. Compound API.',
    category: 'navigation',
    files: [{ path: 'components/floating-action-button.tsx' }],
    registryDependencies: ['use-controllable-state'],
    dependencies: ['motion'],
  },
  {
    name: 'floating-toolbar',
    title: 'Floating Toolbar',
    description:
      'Floating pill toolbar for text selection and canvas actions, with toggle buttons, separators and labels. Position it anywhere.',
    category: 'navigation',
    files: [{ path: 'components/floating-toolbar.tsx' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'split-view',
    title: 'Split View',
    description:
      'Two-pane master/detail layout with a draggable, keyboard-accessible divider and min/max bounds, built on shadcn Resizable.',
    category: 'navigation',
    files: [{ path: 'components/split-view.tsx' }],
    registryDependencies: ['resizable'],
    dependencies: [],
  },
  {
    name: 'inspector-panel',
    title: 'Inspector Panel',
    description:
      'Design-tool inspector with a header, collapsible sections and label/control rows. Composable parts for property panels and sidebars.',
    blockTagline: 'Property panel, sections, rows',
    category: 'blocks',
    blockKind: 'widgets',
    files: [
      {
        path: 'blocks/inspector-panel/inspector-panel.tsx',
        target: 'components/blocks/inspector-panel.tsx',
      },
    ],
    registryDependencies: ['collapsible', 'input-group', 'native-select'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'tenant-switcher',
    title: 'Tenant Switcher',
    description:
      'Workspace, organization or project switcher for multi-tenant apps. Logo or initials, plan or role caption, grouped and searchable list, and a create action. Ships composable parts.',
    blockTagline: 'Workspace switcher, grouped, search',
    category: 'blocks',
    blockKind: 'widgets',
    files: [
      {
        path: 'blocks/tenant-switcher/tenant-switcher.tsx',
        target: 'components/blocks/tenant-switcher.tsx',
      },
    ],
    registryDependencies: ['button', 'command', 'popover', 'dialog', 'field', 'input', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'kpi-grid',
    title: 'KPI Grid',
    description:
      'Hairline-joined grid of KPI tiles with label, value, an up/down/flat delta chip and a sparkline. Ships composable parts.',
    blockTagline: 'KPI tiles, period toggle, sparkline',
    category: 'blocks',
    blockKind: 'widgets',
    files: [
      {
        path: 'blocks/kpi-grid/kpi-grid.tsx',
        target: 'components/blocks/kpi-grid.tsx',
      },
    ],
    registryDependencies: ['toggle-group', 'sparkline'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'quick-actions',
    title: 'Quick Actions',
    description:
      'Grid of dashboard shortcut tiles with icon, label and description; each opens a small form and shows its result in place. Each tile is a button or, via asChild, a link. Ships composable parts.',
    blockTagline: 'Shortcut tiles, inline form, result',
    category: 'blocks',
    blockKind: 'widgets',
    files: [
      {
        path: 'blocks/quick-actions/quick-actions.tsx',
        target: 'components/blocks/quick-actions.tsx',
      },
    ],
    registryDependencies: ['button', 'input', 'popover', 'field'],
    dependencies: ['@radix-ui/react-slot', 'lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'notifications',
    title: 'Notifications',
    description:
      'Notification panel with an All/Unread filter, mark all read, per-item mark read and dismiss, an empty state, and a primary-colored unread marker. Ships composable parts.',
    blockTagline: 'Notification panel, filter, mark read',
    category: 'blocks',
    blockKind: 'widgets',
    files: [
      {
        path: 'blocks/notifications/notifications.tsx',
        target: 'components/blocks/notifications.tsx',
      },
    ],
    registryDependencies: ['button', 'toggle-group', 'empty'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'billing-card',
    title: 'Billing Card',
    description:
      'Current-plan summary with price, a usage meter, billing detail rows and footer actions. Composable parts for billing settings.',
    blockTagline: 'Plan summary, meter, upgrade flow',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/billing-card/billing-card.tsx',
        target: 'components/blocks/billing-card.tsx',
      },
    ],
    registryDependencies: ['button', 'progress', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'subscription-plans',
    title: 'Subscription Plans',
    description:
      'In-app plan selector with featured and current states, a badge, feature checklist and per-plan action. Ships composable parts.',
    blockTagline: 'Plan selector, featured, current',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/subscription-plans/subscription-plans.tsx',
        target: 'components/blocks/subscription-plans.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'alert-dialog', 'spinner'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'api-keys',
    title: 'API Keys',
    description:
      'API key manager with reveal/hide, copy-to-clipboard, key metadata and a create action. Ships composable parts.',
    blockTagline: 'Key manager, one-time reveal, revoke',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/api-keys/api-keys.tsx',
        target: 'components/blocks/api-keys.tsx',
      },
    ],
    registryDependencies: ['button', 'copy-button', 'empty'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'usage-dashboard',
    title: 'Usage Dashboard',
    description:
      'Metered usage panel with per-resource progress bars that tint amber near the limit and red over it. Ships composable parts.',
    blockTagline: 'Metered usage, limit tints',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/usage-dashboard/usage-dashboard.tsx',
        target: 'components/blocks/usage-dashboard.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'creative-studio',
    title: 'Creative Studio',
    description:
      'Dark, cinematic creative-studio landing page: a full-viewport hero with an animated backdrop and pull-up wordmark, a scroll-revealed about section, and a staggered feature-card grid. Framer Motion throughout, with a self-contained warm-cream palette.',
    category: 'templates',
    files: [
      {
        path: 'templates/creative-studio/creative-studio.tsx',
        target: 'components/templates/creative-studio/creative-studio.tsx',
      },
      {
        path: 'templates/creative-studio/hero.tsx',
        target: 'components/templates/creative-studio/hero.tsx',
      },
      {
        path: 'templates/creative-studio/about.tsx',
        target: 'components/templates/creative-studio/about.tsx',
      },
      {
        path: 'templates/creative-studio/features.tsx',
        target: 'components/templates/creative-studio/features.tsx',
      },
      {
        path: 'templates/creative-studio/footer.tsx',
        target: 'components/templates/creative-studio/footer.tsx',
      },
      {
        path: 'templates/creative-studio/primitives.tsx',
        target: 'components/templates/creative-studio/primitives.tsx',
      },
      {
        path: 'templates/creative-studio/fonts.ts',
        target: 'components/templates/creative-studio/fonts.ts',
      },
    ],
    registryDependencies: [],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'agency-landing',
    title: 'Agency Landing',
    description:
      'Bright, shader-lit agency landing page: a full-viewport hero with an animated WebGL backdrop and pill navigation, an editorial about section, a featured-work grid of autoplaying video cards, and a dark closing footer with a call to action. Built on the shaders package, with a self-contained light palette.',
    category: 'templates',
    files: [
      {
        path: 'templates/agency-landing/agency-landing.tsx',
        target: 'components/templates/agency-landing/agency-landing.tsx',
      },
      {
        path: 'templates/agency-landing/hero.tsx',
        target: 'components/templates/agency-landing/hero.tsx',
      },
      {
        path: 'templates/agency-landing/about.tsx',
        target: 'components/templates/agency-landing/about.tsx',
      },
      {
        path: 'templates/agency-landing/case-studies.tsx',
        target: 'components/templates/agency-landing/case-studies.tsx',
      },
      {
        path: 'templates/agency-landing/footer.tsx',
        target: 'components/templates/agency-landing/footer.tsx',
      },
      {
        path: 'templates/agency-landing/primitives.tsx',
        target: 'components/templates/agency-landing/primitives.tsx',
      },
      {
        path: 'templates/agency-landing/shader-background.tsx',
        target: 'components/templates/agency-landing/shader-background.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: ['shaders', 'lucide-react'],
  },
  {
    name: 'mindloop',
    title: 'Mindloop',
    description:
      'Dark, monochrome newsletter landing page: a full-screen video hero with an inline subscribe form, an answer-engine section, scroll-revealed mission copy, a four-up feature grid and a streaming-video call to action. Framer Motion throughout, with a self-contained pure-black palette and liquid-glass accents.',
    category: 'templates',
    files: [
      {
        path: 'templates/mindloop/mindloop.tsx',
        target: 'components/templates/mindloop/mindloop.tsx',
      },
      {
        path: 'templates/mindloop/navbar.tsx',
        target: 'components/templates/mindloop/navbar.tsx',
      },
      {
        path: 'templates/mindloop/hero.tsx',
        target: 'components/templates/mindloop/hero.tsx',
      },
      {
        path: 'templates/mindloop/search.tsx',
        target: 'components/templates/mindloop/search.tsx',
      },
      {
        path: 'templates/mindloop/mission.tsx',
        target: 'components/templates/mindloop/mission.tsx',
      },
      {
        path: 'templates/mindloop/solution.tsx',
        target: 'components/templates/mindloop/solution.tsx',
      },
      {
        path: 'templates/mindloop/cta.tsx',
        target: 'components/templates/mindloop/cta.tsx',
      },
      {
        path: 'templates/mindloop/footer.tsx',
        target: 'components/templates/mindloop/footer.tsx',
      },
      {
        path: 'templates/mindloop/primitives.tsx',
        target: 'components/templates/mindloop/primitives.tsx',
      },
      {
        path: 'templates/mindloop/styles.tsx',
        target: 'components/templates/mindloop/styles.tsx',
      },
      {
        path: 'templates/mindloop/fonts.ts',
        target: 'components/templates/mindloop/fonts.ts',
      },
    ],
    registryDependencies: ['button', 'field'],
    dependencies: ['motion'],
  },
  {
    name: 'portfolio',
    title: 'Portfolio',
    description:
      'Dark, single-page personal portfolio: a counter loading screen, an HLS video hero with a floating nav and a cycling role line, a bento work grid, a journal list, a scroll-pinned parallax gallery with lightbox, count-up stats and a video contact footer. Self-contained dark palette, driven by GSAP and Framer Motion.',
    category: 'templates',
    files: [
      {
        path: 'templates/portfolio/portfolio.tsx',
        target: 'components/templates/portfolio/portfolio.tsx',
      },
      {
        path: 'templates/portfolio/loading-screen.tsx',
        target: 'components/templates/portfolio/loading-screen.tsx',
      },
      {
        path: 'templates/portfolio/hero.tsx',
        target: 'components/templates/portfolio/hero.tsx',
      },
      {
        path: 'templates/portfolio/selected-works.tsx',
        target: 'components/templates/portfolio/selected-works.tsx',
      },
      {
        path: 'templates/portfolio/journal.tsx',
        target: 'components/templates/portfolio/journal.tsx',
      },
      {
        path: 'templates/portfolio/explorations.tsx',
        target: 'components/templates/portfolio/explorations.tsx',
      },
      {
        path: 'templates/portfolio/stats.tsx',
        target: 'components/templates/portfolio/stats.tsx',
      },
      {
        path: 'templates/portfolio/contact.tsx',
        target: 'components/templates/portfolio/contact.tsx',
      },
      {
        path: 'templates/portfolio/background-video.tsx',
        target: 'components/templates/portfolio/background-video.tsx',
      },
      {
        path: 'templates/portfolio/primitives.tsx',
        target: 'components/templates/portfolio/primitives.tsx',
      },
      {
        path: 'templates/portfolio/fonts.ts',
        target: 'components/templates/portfolio/fonts.ts',
      },
      {
        path: 'templates/portfolio/styles.ts',
        target: 'components/templates/portfolio/styles.ts',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['gsap', 'motion'],
  },
  {
    name: 'usd-halo',
    title: 'USD Halo',
    description:
      'Premium fintech landing page for a stablecoin: a full-bleed video hero with a custom halo wordmark and an infinite brand marquee, a meet-the-product card grid, a backers marquee, and a use-modes split with an autoplaying video panel, closing on a dark anchor footer. Self-contained light palette.',
    category: 'templates',
    files: [
      {
        path: 'templates/usd-halo/usd-halo.tsx',
        target: 'components/templates/usd-halo/usd-halo.tsx',
      },
      {
        path: 'templates/usd-halo/navbar.tsx',
        target: 'components/templates/usd-halo/navbar.tsx',
      },
      {
        path: 'templates/usd-halo/hero.tsx',
        target: 'components/templates/usd-halo/hero.tsx',
      },
      {
        path: 'templates/usd-halo/info.tsx',
        target: 'components/templates/usd-halo/info.tsx',
      },
      {
        path: 'templates/usd-halo/backed-by.tsx',
        target: 'components/templates/usd-halo/backed-by.tsx',
      },
      {
        path: 'templates/usd-halo/use-cases.tsx',
        target: 'components/templates/usd-halo/use-cases.tsx',
      },
      {
        path: 'templates/usd-halo/footer.tsx',
        target: 'components/templates/usd-halo/footer.tsx',
      },
      {
        path: 'templates/usd-halo/primitives.tsx',
        target: 'components/templates/usd-halo/primitives.tsx',
      },
      {
        path: 'templates/usd-halo/fonts.ts',
        target: 'components/templates/usd-halo/fonts.ts',
      },
    ],
    registryDependencies: [],
    dependencies: ['lucide-react'],
  },
  {
    name: 'rivr',
    title: 'Rivr',
    description:
      'DeFi staking landing page for a fluid-asset protocol: a video hero on a rounded card with glass stat cards and a carved documentation corner, a metrics band, a bento feature grid, a video call to action and a light footer. Self-contained light palette, Helvetica system type, Framer Motion throughout.',
    category: 'templates',
    files: [
      {
        path: 'templates/rivr/rivr.tsx',
        target: 'components/templates/rivr/rivr.tsx',
      },
      {
        path: 'templates/rivr/navbar.tsx',
        target: 'components/templates/rivr/navbar.tsx',
      },
      {
        path: 'templates/rivr/hero.tsx',
        target: 'components/templates/rivr/hero.tsx',
      },
      {
        path: 'templates/rivr/metrics.tsx',
        target: 'components/templates/rivr/metrics.tsx',
      },
      {
        path: 'templates/rivr/features.tsx',
        target: 'components/templates/rivr/features.tsx',
      },
      {
        path: 'templates/rivr/cta.tsx',
        target: 'components/templates/rivr/cta.tsx',
      },
      {
        path: 'templates/rivr/footer.tsx',
        target: 'components/templates/rivr/footer.tsx',
      },
      {
        path: 'templates/rivr/primitives.tsx',
        target: 'components/templates/rivr/primitives.tsx',
      },
      {
        path: 'templates/rivr/styles.tsx',
        target: 'components/templates/rivr/styles.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'velorah',
    title: 'Velorah',
    description:
      'Dark, premium landing page for an electric RV brand: a full-screen video hero with liquid-glass navigation, a centered tagline, a split feature card with switchable tabs, an HLS streaming statement with a stats row, a video preorder call to action and a multi-column footer. Self-contained pure-black palette, Inter + Instrument Serif type.',
    category: 'templates',
    files: [
      {
        path: 'templates/velorah/velorah.tsx',
        target: 'components/templates/velorah/velorah.tsx',
      },
      {
        path: 'templates/velorah/navbar.tsx',
        target: 'components/templates/velorah/navbar.tsx',
      },
      {
        path: 'templates/velorah/hero.tsx',
        target: 'components/templates/velorah/hero.tsx',
      },
      {
        path: 'templates/velorah/tagline.tsx',
        target: 'components/templates/velorah/tagline.tsx',
      },
      {
        path: 'templates/velorah/feature.tsx',
        target: 'components/templates/velorah/feature.tsx',
      },
      {
        path: 'templates/velorah/statement.tsx',
        target: 'components/templates/velorah/statement.tsx',
      },
      {
        path: 'templates/velorah/cta.tsx',
        target: 'components/templates/velorah/cta.tsx',
      },
      {
        path: 'templates/velorah/footer.tsx',
        target: 'components/templates/velorah/footer.tsx',
      },
      {
        path: 'templates/velorah/primitives.tsx',
        target: 'components/templates/velorah/primitives.tsx',
      },
      {
        path: 'templates/velorah/styles.tsx',
        target: 'components/templates/velorah/styles.tsx',
      },
      {
        path: 'templates/velorah/fonts.ts',
        target: 'components/templates/velorah/fonts.ts',
      },
    ],
    registryDependencies: ['toggle-group'],
  },
  {
    name: 'asme',
    title: 'Asme',
    description:
      'Dark, liquid-glass marketing landing page: a full-viewport hero with a cross-fading background video, a frosted glass pill nav and an inline email form, then scroll-revealed about, featured-video, philosophy and services sections, closing on a multi-column footer. Framer Motion throughout, with a self-contained pure-black palette and Instrument Serif accents.',
    category: 'templates',
    files: [
      {
        path: 'templates/asme/asme.tsx',
        target: 'components/templates/asme/asme.tsx',
      },
      {
        path: 'templates/asme/hero.tsx',
        target: 'components/templates/asme/hero.tsx',
      },
      {
        path: 'templates/asme/navbar.tsx',
        target: 'components/templates/asme/navbar.tsx',
      },
      {
        path: 'templates/asme/about.tsx',
        target: 'components/templates/asme/about.tsx',
      },
      {
        path: 'templates/asme/featured-video.tsx',
        target: 'components/templates/asme/featured-video.tsx',
      },
      {
        path: 'templates/asme/philosophy.tsx',
        target: 'components/templates/asme/philosophy.tsx',
      },
      {
        path: 'templates/asme/services.tsx',
        target: 'components/templates/asme/services.tsx',
      },
      {
        path: 'templates/asme/footer.tsx',
        target: 'components/templates/asme/footer.tsx',
      },
      {
        path: 'templates/asme/primitives.tsx',
        target: 'components/templates/asme/primitives.tsx',
      },
      {
        path: 'templates/asme/styles.tsx',
        target: 'components/templates/asme/styles.tsx',
      },
      {
        path: 'templates/asme/fonts.ts',
        target: 'components/templates/asme/fonts.ts',
      },
    ],
    registryDependencies: ['button', 'field'],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'prism',
    title: 'Prism',
    description:
      'Dark, liquid-glass landing page for an AI web design agency: a fixed glass pill nav, a full-screen video hero whose headline blurs in word by word over a partners row, a video-backed how-it-works statement, alternating feature rows with looping media, a four-card benefits grid, a stats band over a desaturated video, three testimonials and a video call to action that carries the footer. Self-contained pure-black palette, Barlow + Instrument Serif type, CSS entrances only.',
    category: 'templates',
    files: [
      {
        path: 'templates/prism/prism.tsx',
        target: 'components/templates/prism/prism.tsx',
      },
      {
        path: 'templates/prism/navbar.tsx',
        target: 'components/templates/prism/navbar.tsx',
      },
      {
        path: 'templates/prism/hero.tsx',
        target: 'components/templates/prism/hero.tsx',
      },
      {
        path: 'templates/prism/process.tsx',
        target: 'components/templates/prism/process.tsx',
      },
      {
        path: 'templates/prism/features.tsx',
        target: 'components/templates/prism/features.tsx',
      },
      {
        path: 'templates/prism/benefits.tsx',
        target: 'components/templates/prism/benefits.tsx',
      },
      {
        path: 'templates/prism/stats.tsx',
        target: 'components/templates/prism/stats.tsx',
      },
      {
        path: 'templates/prism/testimonials.tsx',
        target: 'components/templates/prism/testimonials.tsx',
      },
      {
        path: 'templates/prism/cta.tsx',
        target: 'components/templates/prism/cta.tsx',
      },
      {
        path: 'templates/prism/footer.tsx',
        target: 'components/templates/prism/footer.tsx',
      },
      {
        path: 'templates/prism/primitives.tsx',
        target: 'components/templates/prism/primitives.tsx',
      },
      {
        path: 'templates/prism/styles.tsx',
        target: 'components/templates/prism/styles.tsx',
      },
      {
        path: 'templates/prism/fonts.ts',
        target: 'components/templates/prism/fonts.ts',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'saas-app',
    title: 'SaaS App',
    description:
      'A SaaS admin app that follows your theme. A collapsible sidebar shell with a command palette, notifications and an account menu. An overview with KPI cards, a revenue chart with ranges, plan usage meters and an activity timeline. A customers table with search, filters, sorting, trends and a detail sheet. A sprint board you can drag, a week calendar of meetings, billing with plans, usage and invoices, and tabbed settings for the workspace, team invites and notifications.',
    category: 'templates',
    files: [
      {
        path: 'templates/saas-app/saas-app.tsx',
        target: 'components/templates/saas-app/saas-app.tsx',
      },
      {
        path: 'templates/saas-app/overview.tsx',
        target: 'components/templates/saas-app/overview.tsx',
      },
      {
        path: 'templates/saas-app/customers.tsx',
        target: 'components/templates/saas-app/customers.tsx',
      },
      {
        path: 'templates/saas-app/projects.tsx',
        target: 'components/templates/saas-app/projects.tsx',
      },
      {
        path: 'templates/saas-app/schedule.tsx',
        target: 'components/templates/saas-app/schedule.tsx',
      },
      {
        path: 'templates/saas-app/billing.tsx',
        target: 'components/templates/saas-app/billing.tsx',
      },
      {
        path: 'templates/saas-app/settings.tsx',
        target: 'components/templates/saas-app/settings.tsx',
      },
      {
        path: 'templates/saas-app/data.ts',
        target: 'components/templates/saas-app/data.ts',
      },
    ],
    registryDependencies: [
      'avatar-stack',
      'badge',
      'button',
      'chart',
      'command-palette',
      'confirm',
      'description-list',
      'direction',
      'dropdown-menu',
      'event-calendar',
      'field',
      'input',
      'input-group',
      'kanban',
      'label',
      'meter',
      'metric-card',
      'native-select',
      'popover',
      'progress',
      'segmented-control',
      'separator',
      'sheet',
      'sidebar',
      'sparkline',
      'switch',
      'table',
      'tabs',
      'timeline',
    ],
    dependencies: ['lucide-react', 'recharts'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'storefront',
    title: 'Storefront',
    description:
      'A shop that follows your theme. An announcement bar, a hero, category tiles and a product grid with category, search and sort. Product pages with colour swatches that swap the photo, sizes, quantity, details, star ratings, reviews and related products. A bag drawer with a promo code and a free-shipping meter, and a checkout with country-aware address fields, shipping methods, card input and an order summary.',
    category: 'templates',
    files: [
      {
        path: 'templates/storefront/storefront.tsx',
        target: 'components/templates/storefront/storefront.tsx',
      },
      {
        path: 'templates/storefront/catalog.tsx',
        target: 'components/templates/storefront/catalog.tsx',
      },
      {
        path: 'templates/storefront/product-card.tsx',
        target: 'components/templates/storefront/product-card.tsx',
      },
      {
        path: 'templates/storefront/product-view.tsx',
        target: 'components/templates/storefront/product-view.tsx',
      },
      {
        path: 'templates/storefront/cart.tsx',
        target: 'components/templates/storefront/cart.tsx',
      },
      {
        path: 'templates/storefront/checkout.tsx',
        target: 'components/templates/storefront/checkout.tsx',
      },
      {
        path: 'templates/storefront/data.ts',
        target: 'components/templates/storefront/data.ts',
      },
    ],
    registryDependencies: [
      'accordion',
      'address-input',
      'alert',
      'announcement-bar',
      'badge',
      'breadcrumb',
      'button',
      'credit-card-input',
      'field',
      'input',
      'input-group',
      'native-select',
      'number-field',
      'progress',
      'radio-group',
      'rating',
      'separator',
      'sheet',
      'toggle-group',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'chat-app',
    title: 'Chat App',
    description:
      'An AI chat app that follows your theme. A collapsible sidebar with pinned and dated chats you can search, rename and delete, and a share dialog. Replies stream in with a reasoning trace, tool calls, markdown with code and tables, sources, copy, feedback and regenerate. The composer takes file attachments, voice notes and a model picker, and suggestions start a new chat.',
    category: 'templates',
    files: [
      {
        path: 'templates/chat-app/chat-app.tsx',
        target: 'components/templates/chat-app/chat-app.tsx',
      },
      {
        path: 'templates/chat-app/use-chat.ts',
        target: 'components/templates/chat-app/use-chat.ts',
      },
      {
        path: 'templates/chat-app/message.tsx',
        target: 'components/templates/chat-app/message.tsx',
      },
      {
        path: 'templates/chat-app/composer.tsx',
        target: 'components/templates/chat-app/composer.tsx',
      },
      {
        path: 'templates/chat-app/data.ts',
        target: 'components/templates/chat-app/data.ts',
      },
    ],
    registryDependencies: [
      'button',
      'confirm',
      'copy-button',
      'dialog',
      'direction',
      'dropdown-menu',
      'file-card',
      'input',
      'markdown',
      'model-selector',
      'reasoning',
      'sidebar',
      'sources',
      'text-shimmer',
      'tool-call',
      'voice-recorder',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'docs-site',
    title: 'Docs Site',
    description:
      'A documentation site that follows your theme. A header with sections and a command-palette search over pages and headings, a grouped sidebar, and a contents list that tracks your place. Pages carry breadcrumbs, copy-page, callouts, live component previews, install commands for each package manager, markdown with code and tables, props tables, a changelog timeline, a was-this-helpful prompt and previous and next links.',
    category: 'templates',
    files: [
      {
        path: 'templates/docs-site/docs-site.tsx',
        target: 'components/templates/docs-site/docs-site.tsx',
      },
      {
        path: 'templates/docs-site/doc-article.tsx',
        target: 'components/templates/docs-site/doc-article.tsx',
      },
      {
        path: 'templates/docs-site/doc-previews.tsx',
        target: 'components/templates/docs-site/doc-previews.tsx',
      },
      {
        path: 'templates/docs-site/doc-search.tsx',
        target: 'components/templates/docs-site/doc-search.tsx',
      },
      {
        path: 'templates/docs-site/data.ts',
        target: 'components/templates/docs-site/data.ts',
      },
    ],
    registryDependencies: [
      'badge',
      'breadcrumb',
      'button',
      'callout',
      'code-block',
      'command-palette',
      'copy-button',
      'data-grid',
      'event-calendar',
      'markdown',
      'rating',
      'table',
      'tabs',
      'textarea',
      'timeline',
      'toc',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'akor',
    title: 'AKOR',
    description:
      'Dark landing page for an intelligent-security firm: a fixed uppercase navbar, a full-screen video hero with copy anchored bottom-start, an inverted near-white services band with a 2x2 numbered card grid, a black about split with a looping video beside a heading-and-mission column, and a simple footer. Self-contained charcoal palette with a vivid green primary, Sora type, CSS entrances only.',
    category: 'templates',
    files: [
      {
        path: 'templates/akor/akor.tsx',
        target: 'components/templates/akor/akor.tsx',
      },
      {
        path: 'templates/akor/navbar.tsx',
        target: 'components/templates/akor/navbar.tsx',
      },
      {
        path: 'templates/akor/hero.tsx',
        target: 'components/templates/akor/hero.tsx',
      },
      {
        path: 'templates/akor/services.tsx',
        target: 'components/templates/akor/services.tsx',
      },
      {
        path: 'templates/akor/about.tsx',
        target: 'components/templates/akor/about.tsx',
      },
      {
        path: 'templates/akor/footer.tsx',
        target: 'components/templates/akor/footer.tsx',
      },
      {
        path: 'templates/akor/primitives.tsx',
        target: 'components/templates/akor/primitives.tsx',
      },
      {
        path: 'templates/akor/styles.tsx',
        target: 'components/templates/akor/styles.tsx',
      },
      {
        path: 'templates/akor/fonts.ts',
        target: 'components/templates/akor/fonts.ts',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'nexacore',
    title: 'NexaCore',
    description:
      'Light enterprise-infrastructure landing page: a floating pill navbar that shrinks on scroll, a full-screen video hero, a dark service-card grid that unfolds on hover, a chaos-versus-control split around a circular streaming video, and a four-pillar delivery staircase. Self-contained navy-and-lavender palette with multi-stop brand gradients, driven by lucide-react.',
    category: 'templates',
    files: [
      {
        path: 'templates/nexacore/nexacore.tsx',
        target: 'components/templates/nexacore/nexacore.tsx',
      },
      {
        path: 'templates/nexacore/navbar.tsx',
        target: 'components/templates/nexacore/navbar.tsx',
      },
      {
        path: 'templates/nexacore/hero.tsx',
        target: 'components/templates/nexacore/hero.tsx',
      },
      {
        path: 'templates/nexacore/trusted.tsx',
        target: 'components/templates/nexacore/trusted.tsx',
      },
      {
        path: 'templates/nexacore/service-card.tsx',
        target: 'components/templates/nexacore/service-card.tsx',
      },
      {
        path: 'templates/nexacore/freedom.tsx',
        target: 'components/templates/nexacore/freedom.tsx',
      },
      {
        path: 'templates/nexacore/precision.tsx',
        target: 'components/templates/nexacore/precision.tsx',
      },
      {
        path: 'templates/nexacore/primitives.tsx',
        target: 'components/templates/nexacore/primitives.tsx',
      },
      {
        path: 'templates/nexacore/styles.tsx',
        target: 'components/templates/nexacore/styles.tsx',
      },
      {
        path: 'templates/nexacore/fonts.ts',
        target: 'components/templates/nexacore/fonts.ts',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'aurael',
    title: 'Aurael',
    description:
      'Bilingual (EN/AR) landing page for a home-solar brand, built around a day/night control that re-themes the whole page: a full-height photographic hero that cross-fades between morning and night, then hairline-ruled bands with a sticky meta rail for how it works, cases, about, careers, resources and customers. Self-contained morning/night palettes, Inter + Manrope with Cairo for Arabic, and RTL that follows the surrounding document.',
    category: 'templates',
    files: [
      {
        path: 'templates/aurael/aurael.tsx',
        target: 'components/templates/aurael/aurael.tsx',
      },
      {
        path: 'templates/aurael/hero.tsx',
        target: 'components/templates/aurael/hero.tsx',
      },
      {
        path: 'templates/aurael/how-it-works.tsx',
        target: 'components/templates/aurael/how-it-works.tsx',
      },
      {
        path: 'templates/aurael/cases.tsx',
        target: 'components/templates/aurael/cases.tsx',
      },
      {
        path: 'templates/aurael/about.tsx',
        target: 'components/templates/aurael/about.tsx',
      },
      {
        path: 'templates/aurael/careers.tsx',
        target: 'components/templates/aurael/careers.tsx',
      },
      {
        path: 'templates/aurael/resources.tsx',
        target: 'components/templates/aurael/resources.tsx',
      },
      {
        path: 'templates/aurael/customers.tsx',
        target: 'components/templates/aurael/customers.tsx',
      },
      {
        path: 'templates/aurael/footer.tsx',
        target: 'components/templates/aurael/footer.tsx',
      },
      {
        path: 'templates/aurael/primitives.tsx',
        target: 'components/templates/aurael/primitives.tsx',
      },
      {
        path: 'templates/aurael/styles.tsx',
        target: 'components/templates/aurael/styles.tsx',
      },
      {
        path: 'templates/aurael/fonts.ts',
        target: 'components/templates/aurael/fonts.ts',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'novael',
    title: 'Novael',
    description:
      'Bilingual (EN/AR) landing page for a technology services firm: a fixed scroll-spy navbar over a headline that sits on a photographic band, an overlapping intro card and count-up stats, a marquee of past employers, a teal service slab, a project grid whose captions expand on hover, and a contact section that doubles as the footer. Self-contained dark palette, Inter + Manrope with Cairo for Arabic, and RTL that follows the surrounding document.',
    category: 'templates',
    files: [
      {
        path: 'templates/novael/novael.tsx',
        target: 'components/templates/novael/novael.tsx',
      },
      {
        path: 'templates/novael/navbar.tsx',
        target: 'components/templates/novael/navbar.tsx',
      },
      {
        path: 'templates/novael/hero.tsx',
        target: 'components/templates/novael/hero.tsx',
      },
      {
        path: 'templates/novael/team.tsx',
        target: 'components/templates/novael/team.tsx',
      },
      {
        path: 'templates/novael/services.tsx',
        target: 'components/templates/novael/services.tsx',
      },
      {
        path: 'templates/novael/works.tsx',
        target: 'components/templates/novael/works.tsx',
      },
      {
        path: 'templates/novael/contact.tsx',
        target: 'components/templates/novael/contact.tsx',
      },
      {
        path: 'templates/novael/primitives.tsx',
        target: 'components/templates/novael/primitives.tsx',
      },
      {
        path: 'templates/novael/styles.tsx',
        target: 'components/templates/novael/styles.tsx',
      },
      {
        path: 'templates/novael/fonts.ts',
        target: 'components/templates/novael/fonts.ts',
      },
    ],
    registryDependencies: ['button', 'marquee'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'hero-06',
    title: 'Hero 06',
    subtitle: 'Personal Portfolio Hero',
    description:
      'Centered personal hero: a live "available for work" badge, a serif headline with a primary-tinted emphasis span, a sub-line, a three-stat row with hairline dividers, dual rounded CTAs, and a tooltip-backed core-stack icon row framed by gradient rules. Rotated geometric border accents zoom in behind it (and stay still under reduced motion).',
    blockTagline: 'Centered, stat row, geometric accents',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-06/hero-06.tsx',
        target: 'components/blocks/hero-06.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'tooltip'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'hero-07',
    title: 'Hero 07',
    subtitle: 'Word Reveal Hero',
    description:
      'Centered hero with a word-by-word blur-in serif headline, a glass beta badge with a live dot, dual rounded CTAs, and animated beam line-art SVGs that trace the top, bottom, and both sides of the section. Respects reduced-motion.',
    blockTagline: 'Beam line-art, word-by-word reveal, dual CTA',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-07/hero-07.tsx',
        target: 'components/blocks/hero-07.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'hero-08',
    title: 'Hero 08',
    subtitle: 'App Preview Hero',
    description:
      'Centered hero on a framed, token-lit panel: a pill badge, a serif headline with an italic emphasis span, sub-copy, dual CTA buttons, and a window preview of a task board with named cards and statuses. Everything rises in with a staggered entrance that respects reduced motion.',
    blockTagline: 'Centered, framed panel, board preview',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-08/hero-08.tsx',
        target: 'components/blocks/hero-08.tsx',
      },
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'testimonial-03',
    title: 'Testimonial 03',
    subtitle: 'Statement Quote Testimonial',
    description:
      'Centered statement quote with a serif display, an inline quote glyph in the corner, gradient hairline dividers, and a highlighted phrase, closed by a small attribution line.',
    blockTagline: 'Statement quote, serif display, highlight',
    category: 'blocks',
    blockKind: 'testimonial',
    files: [
      {
        path: 'blocks/testimonial-03/testimonial-03.tsx',
        target: 'components/blocks/testimonial-03.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'testimonial-04',
    title: 'Testimonial 04',
    subtitle: 'Testimonial Card Grid',
    description:
      'Three-column quote grid under a centered pill badge and word-by-word headline. Each card opens with a quote mark, then the quote and an author line. Cards rise in with a short stagger.',
    blockTagline: 'Quote grid, word-by-word headline, staggered rise',
    category: 'blocks',
    blockKind: 'testimonial',
    files: [
      {
        path: 'blocks/testimonial-04/testimonial-04.tsx',
        target: 'components/blocks/testimonial-04.tsx',
      },
    ],
    registryDependencies: ['badge'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'testimonial-05',
    title: 'Testimonial 05',
    subtitle: 'Case Study Carousel',
    description:
      'Customer stories carousel where each card leads with a measured result, then a short quote, the person behind it and a link to the case study, with a slide counter and a segmented progress bar.',
    blockTagline: 'Metric first, Case studies, Segmented progress',
    category: 'blocks',
    blockKind: 'testimonial',
    files: [
      {
        path: 'blocks/testimonial-05/testimonial-05.tsx',
        target: 'components/blocks/testimonial-05.tsx',
      },
    ],
    registryDependencies: ['avatar', 'carousel'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'cta-04',
    title: 'CTA 04',
    subtitle: 'Copy Email CTA',
    description:
      'Centered get-in-touch CTA with a pill eyebrow, serif headline, mail button, a copy-to-clipboard email address, and GitHub and LinkedIn icon buttons, capped by a soft radial glow dome with a starfield speckle.',
    blockTagline: 'Centered, glow dome, copy email',
    category: 'blocks',
    blockKind: 'cta',
    files: [
      {
        path: 'blocks/cta-04/cta-04.tsx',
        target: 'components/blocks/cta-04.tsx',
      },
    ],
    registryDependencies: ['button', 'copy-button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'cta-05',
    title: 'CTA 05',
    subtitle: 'Email and Call CTA',
    description:
      'Contact CTA panel with a scroll-reactive radial glow, an eyebrow badge, a word-by-word reveal headline, and two contact actions (email and call) each pairing a button with its detail line.',
    blockTagline: 'Scroll-lit glow, contact actions, word reveal',
    category: 'blocks',
    blockKind: 'cta',
    files: [
      {
        path: 'blocks/cta-05/cta-05.tsx',
        target: 'components/blocks/cta-05.tsx',
      },
    ],
    registryDependencies: ['button', 'copy-button'],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'cta-06',
    title: 'CTA 06',
    subtitle: 'Gradient Banner CTA',
    description:
      'CTA banner on one tokenized gradient surface: an eyebrow label, a serif headline with an italic emphasis, short sub-copy, and a primary action button that rises in.',
    blockTagline: 'Single panel, gradient surface, rise-in',
    category: 'blocks',
    blockKind: 'cta',
    files: [
      {
        path: 'blocks/cta-06/cta-06.tsx',
        target: 'components/blocks/cta-06.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'footer-02',
    title: 'Footer 02',
    subtitle: 'Rounded Top Footer',
    description:
      'Rounded-top footer with a brand block beside a multi-column link grid. Each column caps at five links and shows a "View all" arrow when there are more. A soft radial tint sits behind the top edge, and a bottom meta row carries the copyright and secondary links.',
    blockTagline: 'Rounded top, brand + columns, radial tint',
    category: 'blocks',
    blockKind: 'footer',
    files: [
      {
        path: 'blocks/footer-02/footer-02.tsx',
        target: 'components/blocks/footer-02.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: ['lucide-react'],
  },
  {
    name: 'footer-03',
    title: 'Footer 03',
    subtitle: 'Boxed Panel Footer',
    description:
      'Boxed link-column footer: a two-column brand block with wordmark, blurb, and ghost social buttons, two link columns, and a divided copyright row. Sits in a soft outlined panel.',
    blockTagline: 'Boxed panel, brand + link columns, social row',
    category: 'blocks',
    blockKind: 'footer',
    files: [
      {
        path: 'blocks/footer-03/footer-03.tsx',
        target: 'components/blocks/footer-03.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: [],
  },
  {
    name: 'footer-04',
    title: 'Footer 04',
    subtitle: 'Newsletter Footer',
    description:
      'Four-column footer lit by slow light rays falling from the top edge: brand mark and blurb, a contact column with WhatsApp and email links, a location column, and a subscribe form whose placeholder cycles through prompts. Columns and links rise in with staggered motion; a divided copyright row closes it. Rays hold still under reduced-motion.',
    blockTagline: 'Light rays, contact columns, validated subscribe',
    category: 'blocks',
    blockKind: 'footer',
    files: [
      {
        path: 'blocks/footer-04/footer-04.tsx',
        target: 'components/blocks/footer-04.tsx',
      },
      {
        path: 'blocks/footer-04/footer-04-beams.tsx',
        target: 'components/blocks/footer-04-beams.tsx',
      },
    ],
    registryDependencies: ['button', 'input', 'separator'],
    dependencies: ['lucide-react', 'motion'],
  },
  {
    name: 'faq-05',
    title: 'FAQ 05',
    subtitle: 'Split Layout FAQ',
    description:
      'Two-column FAQ block: an eyebrow, serif headline and short intro sit on the start side; a single-open accordion of five questions sits on the end side, split by a vertical divider that collapses to a stacked layout on mobile.',
    blockTagline: 'Split layout, divider, single accordion',
    category: 'blocks',
    blockKind: 'faq',
    files: [
      {
        path: 'blocks/faq-05/faq-05.tsx',
        target: 'components/blocks/faq-05.tsx',
      },
    ],
    registryDependencies: ['accordion'],
    dependencies: [],
  },
  {
    name: 'faq-06',
    title: 'FAQ 06',
    subtitle: 'Card Accordion FAQ',
    description:
      'Centered FAQ with a pill badge, a word-by-word headline reveal and a short intro above a multi-open accordion where each question is its own bordered card that rises in with a staggered delay and tints slightly when open. Ships composable parts.',
    blockTagline: 'Card accordion, staggered rise, multi-open',
    category: 'blocks',
    blockKind: 'faq',
    files: [
      {
        path: 'blocks/faq-06/faq-06.tsx',
        target: 'components/blocks/faq-06.tsx',
      },
    ],
    registryDependencies: ['accordion', 'badge'],
  },
  {
    name: 'contact-02',
    title: 'Contact 02',
    subtitle: 'Contact Info Grid',
    description:
      'Bordered contact section with a serif header and a three-column info grid: email with a copy button, location, and social pills.',
    blockTagline: 'Info grid, copy email, social pills',
    category: 'blocks',
    blockKind: 'contact',
    files: [
      {
        path: 'blocks/contact-02/contact-02.tsx',
        target: 'components/blocks/contact-02.tsx',
      },
    ],
    registryDependencies: ['button', 'separator'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'contact-03',
    title: 'Contact 03',
    subtitle: 'Glow Contact Panel',
    description:
      'Centered contact panel whose bottom glow widens as the section scrolls into view, with a pill badge, a word-by-word headline reveal, two short paragraphs, and a two-column CTA grid: an email button with the address and a copy button beneath it and an outline call button that opens a WhatsApp chat. Ships composable parts.',
    blockTagline: 'Scroll glow, word reveal, copy email',
    category: 'blocks',
    blockKind: 'contact',
    files: [
      {
        path: 'blocks/contact-03/contact-03.tsx',
        target: 'components/blocks/contact-03.tsx',
      },
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'contact-04',
    title: 'Contact 04',
    subtitle: 'Support Ticket Form',
    description:
      'Support contact section with a live reply-time line from fixed support hours, contact channels, common questions, and a ticket form that suggests help articles as you type the subject.',
    blockTagline: 'Reply time, Suggested answers, Ticket form',
    category: 'blocks',
    blockKind: 'contact',
    files: [
      {
        path: 'blocks/contact-04/contact-04.tsx',
        target: 'components/blocks/contact-04.tsx',
      },
    ],
    registryDependencies: ['accordion', 'button', 'field', 'input', 'select', 'textarea', 'spinner'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'toc',
    title: 'Table of Contents',
    description:
      'On-this-page navigation that tracks the active heading as you scroll and highlights it with a moving border marker. Takes a flat or nested items list, or composes from parts. Smooth scroll respects reduced-motion.',
    category: 'navigation',
    files: [{ path: 'components/toc.tsx' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'app-shell-05',
    title: 'App Shell 05',
    subtitle: 'Documents App Shell',
    description:
      'Inset sidebar app shell: a collapsible icon sidebar with a brand header, grouped Workspace and Tools nav (with a Beta badge), and an account menu in the footer, paired with a sticky header carrying the sidebar toggle and a breadcrumb. The inset holds a documents list with status filters that actually filter.',
    blockTagline: 'Inset sidebar, grouped nav, filterable documents',
    category: 'blocks',
    blockKind: 'app-shell',
    files: [
      {
        path: 'blocks/app-shell-05/app-shell-05.tsx',
        target: 'components/blocks/app-shell-05.tsx',
      },
    ],
    registryDependencies: [
      'avatar',
      'badge',
      'breadcrumb',
      'button',
      'direction',
      'dropdown-menu',
      'separator',
      'sidebar',
    ],
    dependencies: ['lucide-react'],
  },
  {
    name: 'app-shell-06',
    title: 'App Shell 06',
    subtitle: 'Nested App Sidebar',
    description:
      'A nested app sidebar for shadcn/ui. Open a project or settings and the whole sidebar slides to its own links, like the Vercel dashboard, instead of expanding a dropdown. A back row slides out again, the breadcrumb follows the path, and multi-level menus go as deep as you need. The page shows stats and recent activity for the workspace or the open project. Built from sidebar tokens, so it takes on your theme.',
    blockTagline: 'Multi-level sidebar that slides to each section',
    category: 'blocks',
    blockKind: 'app-shell',
    files: [
      {
        path: 'blocks/app-shell-06/app-shell-06.tsx',
        target: 'components/blocks/app-shell-06.tsx',
      },
    ],
    registryDependencies: ['breadcrumb', 'direction', 'separator', 'sidebar'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'dashboard-06',
    title: 'Dashboard 06',
    subtitle: 'Pipeline Runs Dashboard',
    description:
      'Pipeline overview dashboard: four stat cards for success, failure, skipped, and live activity, a clickable latest-runs bar chart with a run breakdown panel, and a recent-runs list. The active-now stat uses the primary color for live state; every color is a theme token, so it works in light and dark.',
    blockTagline: 'Stat cards, runs chart, breakdown panel',
    category: 'blocks',
    blockKind: 'dashboard',
    files: [
      {
        path: 'blocks/dashboard-06/dashboard-06.tsx',
        target: 'components/blocks/dashboard-06.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'card', 'chart', 'empty'],
    dependencies: ['recharts', 'lucide-react'],
    docs: "Charts run on recharts via the shadcn chart primitive. Give ChartContainer's parent an explicit height, and update chartConfig's keys when you swap in real data.",
  },
  {
    name: 'confirm',
    title: 'Confirm',
    description:
      'Imperative confirmation dialog: a root provider plus a useConfirm hook that resolves a promise on confirm or cancel. Default or destructive tone, an optional icon, and an async confirm action with a pending spinner.',
    category: 'display',
    files: [{ path: 'components/confirm.tsx' }],
    registryDependencies: ['alert-dialog', 'button', 'spinner'],
    dependencies: [],
  },
  {
    name: 'unsaved-guard',
    title: 'Unsaved Guard',
    description:
      'Unsaved-changes guard: a root provider plus a useUnsavedGuard hook. Warns before reload, tab close and in-app link navigation, and returns a guard(proceed) to wrap programmatic navigation in a confirm dialog.',
    category: 'display',
    files: [{ path: 'components/unsaved-guard.tsx' }],
    registryDependencies: ['confirm'],
    dependencies: [],
  },
  {
    name: 'data-grid',
    title: 'Data Grid',
    description:
      'Spreadsheet-style grid you edit in place: arrow keys move between cells, typing or Enter starts an edit, Tab and Enter commit and move on, Escape cancels. Text, number, select and checkbox columns, shift to select a range, Delete to clear it, copy and paste with spreadsheets, a running sum of the selection, and Add row.',
    category: 'data',
    files: [{ path: 'components/data-grid.tsx' }],
    registryDependencies: ['button', 'checkbox', 'native-select', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'data-table',
    title: 'Data Table',
    description:
      'TanStack-powered data table: faceted, text, range and date filters, sortable columns, column visibility, row selection and pagination, with page, sort and filters kept in the URL. One useDataTable hook drives it: pass pageCount to query server-side, or omit it to sort, filter and page a local array in memory. Ships as a folder of composable parts.',
    category: 'data',
    files: [
      {
        path: 'components/data-table/data-table.tsx',
        target: 'components/data-table/data-table.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-toolbar.tsx',
        target: 'components/data-table/data-table-toolbar.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-column-header.tsx',
        target: 'components/data-table/data-table-column-header.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-pagination.tsx',
        target: 'components/data-table/data-table-pagination.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-view-options.tsx',
        target: 'components/data-table/data-table-view-options.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-faceted-filter.tsx',
        target: 'components/data-table/data-table-faceted-filter.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-slider-filter.tsx',
        target: 'components/data-table/data-table-slider-filter.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-date-filter.tsx',
        target: 'components/data-table/data-table-date-filter.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/data-table-skeleton.tsx',
        target: 'components/data-table/data-table-skeleton.tsx',
        type: 'registry:component',
      },
      {
        path: 'components/data-table/use-data-table.ts',
        target: 'components/data-table/use-data-table.ts',
        type: 'registry:hook',
      },
      {
        path: 'components/data-table/data-table-features.ts',
        target: 'components/data-table/data-table-features.ts',
        type: 'registry:lib',
      },
      {
        path: 'components/data-table/data-table-parsers.ts',
        target: 'components/data-table/data-table-parsers.ts',
        type: 'registry:lib',
      },
      {
        path: 'components/data-table/data-table-utils.ts',
        target: 'components/data-table/data-table-utils.ts',
        type: 'registry:lib',
      },
      {
        path: 'components/data-table/data-table-labels.ts',
        target: 'components/data-table/data-table-labels.ts',
        type: 'registry:lib',
      },
    ],
    registryDependencies: [
      'badge',
      'button',
      'calendar',
      'command',
      'dropdown-menu',
      'field',
      'input',
      'popover',
      'select',
      'separator',
      'skeleton',
      'slider',
      'table',
    ],
    dependencies: ['@tanstack/react-table', 'lucide-react', 'nuqs', 'react-day-picker', 'zod'],
    docs: "Needs a NuqsAdapter wrapping your app (nuqs) or the URL-synced page/sort/filter state won't work. Built for @tanstack/react-table v9; the table's features, row models and column meta typing live in data-table-features.ts. Component files keep a \"use no memo\" pragma, required under the React Compiler because column/row getter reads would otherwise be memoized stale, so don't remove it.",
  },
  {
    name: 'process-01',
    title: 'Process 01',
    subtitle: 'Getting Started Steps',
    description:
      'Team onboarding in three indexed steps (invite, connect tools, ship the first project), each with a primary hairline, a title, a body and a short detail line.',
    blockTagline: 'Getting started, 3 steps, index kicker',
    category: 'blocks',
    blockKind: 'process',
    files: [
      {
        path: 'blocks/process-01/process-01.tsx',
        target: 'components/blocks/process-01.tsx',
      },
    ],
    registryDependencies: [],
  },
  {
    name: 'process-02',
    title: 'Process 02',
    subtitle: 'Install Steps Walkthrough',
    description:
      'Four-step install section. Picking a step fills the connector up to it and swaps in a detail panel with a short checklist, and the section closes on a copyable install command.',
    blockTagline: 'Four steps, Filling connector, Copyable command',
    category: 'blocks',
    blockKind: 'process',
    files: [
      {
        path: 'blocks/process-02/process-02.tsx',
        target: 'components/blocks/process-02.tsx',
      },
    ],
    registryDependencies: ['copy-button', 'tabs'],
    dependencies: ['class-variance-authority', 'lucide-react'],
  },
  {
    name: 'process-03',
    title: 'Process 03',
    subtitle: 'Interactive Steps Panel',
    description:
      'How-it-works section with three numbered steps beside a panel that shows what each step looks like: a repository list, the detected settings and a deploy log. Pick a step or walk through with Back and Next.',
    blockTagline: 'Numbered steps, live panel, back and next',
    category: 'blocks',
    blockKind: 'process',
    files: [
      {
        path: 'blocks/process-03/process-03.tsx',
        target: 'components/blocks/process-03.tsx',
      },
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'feature-03',
    title: 'Feature 03',
    subtitle: 'Terminal Feature Bento',
    description:
      'Bento explaining install: a lead tile with the shadcn add command and the files it writes, beside five indexed tiles on dependencies, aliases, npm packages, tokens and runtime.',
    blockTagline: 'Bento grid, terminal lead tile, index kicker',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-03/feature-03.tsx',
        target: 'components/blocks/feature-03.tsx',
      },
    ],
    registryDependencies: [],
  },
  {
    name: 'feature-04',
    title: 'Feature 04',
    subtitle: 'Services Card Grid',
    description:
      'Services grid: a pill badge, title and intro over a three-column set of numbered cards, each with a small icon, title, blurb, a checked list of what is included and the typical length of the engagement. Cards rise in with a staggered CSS entrance.',
    blockTagline: 'Icon cards, primary glow, bullet list',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-04/feature-04.tsx',
        target: 'components/blocks/feature-04.tsx',
      },
    ],
    registryDependencies: ['badge'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'feature-05',
    title: 'Feature 05',
    subtitle: 'Company Values Grid',
    description:
      'Values section: a centered header over a two-column, offset grid of six glass cards, each backed by a static dot pattern in the primary color, rising in with a staggered CSS entrance.',
    blockTagline: 'Offset columns, dotted pattern, glass cards',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-05/feature-05.tsx',
        target: 'components/blocks/feature-05.tsx',
      },
    ],
    registryDependencies: ['badge'],
  },
  {
    name: 'feature-06',
    title: 'Feature 06',
    subtitle: 'About Story Cards',
    description:
      'About section: a centered animated header over two equal story cards, each decorated with a fading SVG grid pattern and a token-lit gradient, with a heading and two paragraphs that rise in after the card. Reduced-motion renders everything in place.',
    blockTagline: 'Two story cards, grid pattern, staggered copy',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-06/feature-06.tsx',
        target: 'components/blocks/feature-06.tsx',
      },
    ],
    registryDependencies: ['badge'],
  },
  {
    name: 'comparison-01',
    title: 'Comparison 01',
    subtitle: 'Competitor Comparison',
    description:
      'Two-column us-and-them panel: a featured column of checked points beside a muted column of the usual trade-offs, split by a divider that stacks on mobile.',
    blockTagline: 'Us vs them, two columns, check and minus rows',
    category: 'blocks',
    blockKind: 'comparison',
    files: [
      {
        path: 'blocks/comparison-01/comparison-01.tsx',
        target: 'components/blocks/comparison-01.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'comparison-02',
    title: 'Comparison 02',
    subtitle: 'Feature Matrix Comparison',
    description:
      'Three-column feature matrix with a highlighted middle column, mixed tick and text cells, and a call to action in the footer row.',
    blockTagline: 'Three columns, feature matrix, highlighted column',
    category: 'blocks',
    blockKind: 'comparison',
    files: [
      {
        path: 'blocks/comparison-02/comparison-02.tsx',
        target: 'components/blocks/comparison-02.tsx',
      },
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'comparison-03',
    title: 'Comparison 03',
    subtitle: 'Before and After Comparison',
    description:
      'Before and after panels side by side, the old way muted with crosses and the new way ticked, a Before/After switch on small screens, closing on an outcome strip.',
    blockTagline: 'Before and after, two panels, outcome strip',
    category: 'blocks',
    blockKind: 'comparison',
    files: [
      {
        path: 'blocks/comparison-03/comparison-03.tsx',
        target: 'components/blocks/comparison-03.tsx',
      },
    ],
    registryDependencies: ['button', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'comparison-04',
    title: 'Comparison 04',
    subtitle: 'Sticky Plan Comparison',
    description:
      'Three-plan feature matrix with a sticky plan header, a column highlight that follows the pointer, a switch that hides rows where every plan is equal, and a single-plan picker on small screens.',
    blockTagline: 'Sticky plans, Column focus, Differences only',
    category: 'blocks',
    blockKind: 'comparison',
    files: [
      {
        path: 'blocks/comparison-04/comparison-04.tsx',
        target: 'components/blocks/comparison-04.tsx',
      },
    ],
    registryDependencies: ['button', 'label', 'switch', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'newsletter-01',
    title: 'Newsletter 01',
    subtitle: 'Newsletter Signup',
    description:
      'Centered subscribe panel with an inline email form, inline validation and a success state that swaps in a confirmation once a valid address is entered.',
    blockTagline: 'Inline subscribe, validation, success state',
    category: 'blocks',
    blockKind: 'newsletter',
    files: [
      {
        path: 'blocks/newsletter-01/newsletter-01.tsx',
        target: 'components/blocks/newsletter-01.tsx',
      },
    ],
    registryDependencies: ['button', 'field', 'input'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'newsletter-02',
    title: 'Newsletter 02',
    subtitle: 'Referral Waitlist',
    description:
      'Waitlist form that validates the address, shows a brief loading state, then returns your place in line with an invite link to copy and the referral rewards it unlocks.',
    blockTagline: 'Waitlist position, Invite link, Referral tiers',
    category: 'blocks',
    blockKind: 'newsletter',
    files: [
      {
        path: 'blocks/newsletter-02/newsletter-02.tsx',
        target: 'components/blocks/newsletter-02.tsx',
      },
    ],
    registryDependencies: [
      'animated-number',
      'avatar-stack',
      'button',
      'copy-button',
      'field',
      'input-group',
      'progress',
      'spinner',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'newsletter-03',
    title: 'Newsletter 03',
    subtitle: 'Newsletter with Past Issues',
    description:
      'Newsletter signup beside a list of recent issues. Subscribers choose topics with checkboxes, the form validates the email and the selection, and the confirmation names the topics chosen.',
    blockTagline: 'Topic checkboxes, validation, recent issues',
    category: 'blocks',
    blockKind: 'newsletter',
    files: [
      {
        path: 'blocks/newsletter-03/newsletter-03.tsx',
        target: 'components/blocks/newsletter-03.tsx',
      },
    ],
    registryDependencies: ['button', 'checkbox', 'field', 'input'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'careers-01',
    title: 'Careers 01',
    subtitle: 'Open Roles List',
    description:
      'Open-roles list with department filter pills and rows that show title, department, location and type, each linking out with a hover arrow.',
    blockTagline: 'Open roles, department filter, linked rows',
    category: 'blocks',
    blockKind: 'careers',
    files: [
      {
        path: 'blocks/careers-01/careers-01.tsx',
        target: 'components/blocks/careers-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'careers-02',
    title: 'Careers 02',
    subtitle: 'Job Posting Page',
    description:
      'Single job posting with the role details, a numbered hiring process and a sticky apply form with CV upload, validation and a success state. On small screens a sticky button jumps to the form.',
    blockTagline: 'Role details, Hiring stages, Apply form',
    category: 'blocks',
    blockKind: 'careers',
    files: [
      {
        path: 'blocks/careers-02/careers-02.tsx',
        target: 'components/blocks/careers-02.tsx',
      },
    ],
    registryDependencies: ['button', 'field', 'file-dropzone', 'input', 'separator', 'textarea', 'spinner'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'careers-03',
    title: 'Careers 03',
    subtitle: 'Principles and Grouped Roles',
    description:
      'Careers page section with numbered working principles and open roles grouped by team. Team links jump to each group, and a remote-only switch filters the roles and updates the counts.',
    blockTagline: 'Numbered principles, roles by team, remote filter',
    category: 'blocks',
    blockKind: 'careers',
    files: [
      {
        path: 'blocks/careers-03/careers-03.tsx',
        target: 'components/blocks/careers-03.tsx',
      },
    ],
    registryDependencies: ['button', 'label', 'switch'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'hero-09',
    title: 'Hero 09',
    subtitle: 'Scroll Zoom Hero',
    description:
      'Full-viewport product hero on a rounded card that zooms out as the page scrolls: an inline nav with brand and actions, a serif headline, sub-copy, dual CTAs, a labelled step-type strip, a drifting WebGL gradient mixed from the theme tokens, a bouncing scroll cue and a carved stat corner. Reduced-motion aware.',
    blockTagline: 'Zoom-out card, fluid gradient, carved stats',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-09/hero-09.tsx',
        target: 'components/blocks/hero-09.tsx',
      },
      {
        path: 'blocks/hero-09/hero-09-backdrop.tsx',
        target: 'components/blocks/hero-09-backdrop.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'feature-07',
    title: 'Feature 07',
    subtitle: 'Problem Framing Cards',
    description:
      'Problem-framing trio: a badge and serif headline with a muted second half above three cards. Each card opens with a small scene of the problem (a YAML file with a bad indent, a run of retried builds, a chat asking who knows the config), then a number, title and short description. Cards fade up in sequence, stilled under reduced motion.',
    blockTagline: 'Orb icons, concentric rings, staggered reveal',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-07/feature-07.tsx',
        target: 'components/blocks/feature-07.tsx',
      },
    ],
    registryDependencies: ['badge'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'feature-08',
    title: 'Feature 08',
    subtitle: 'Spotlight Feature Grid',
    description:
      'Six-card feature grid on hairline rails: each card carries an inline icon beside its title, a title and a description, corner crosshair marks, and a radial spotlight that follows the pointer on hover. Primary-tinted top glow per card.',
    blockTagline: 'Pointer spotlight, hairline rails, crosshair corners',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-08/feature-08.tsx',
        target: 'components/blocks/feature-08.tsx',
      },
    ],
    registryDependencies: ['badge'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'feature-09',
    title: 'Feature 09',
    subtitle: 'Selectable Feature Bento',
    description:
      'Selectable catalog bento on a hairline grid: step cells with a large faded icon, title and description; picking one shows its sample settings in a panel below. Crosshair frames clip at the cell edge.',
    blockTagline: 'Bento grid, selectable steps, settings panel',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-09/feature-09.tsx',
        target: 'components/blocks/feature-09.tsx',
      },
    ],
    registryDependencies: ['badge'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'feature-10',
    title: 'Feature 10',
    subtitle: 'Mixed Overview Bento',
    description:
      'Mixed-cell overview bento: a quote with attribution, two metric tiles, a latest-drop card with a CardAction, and a three-job list, all on one hairline lattice.',
    blockTagline: 'Mixed cells, quote, metrics, latest drop',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-10/feature-10.tsx',
        target: 'components/blocks/feature-10.tsx',
      },
    ],
    registryDependencies: ['avatar', 'button', 'card'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'feature-11',
    title: 'Feature 11',
    subtitle: 'Vertical Feature Tabs',
    description:
      'Feature switcher for a shared inbox: a vertical tab list of three capabilities beside a panel previewing each one, from assigned conversations to saved replies and snooze times. Arrow keys move between tabs and the panel follows.',
    blockTagline: 'Vertical tabs, preview panel, inbox rows',
    category: 'blocks',
    blockKind: 'feature',
    files: [
      {
        path: 'blocks/feature-11/feature-11.tsx',
        target: 'components/blocks/feature-11.tsx',
      },
    ],
    registryDependencies: ['avatar', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'bento-01',
    title: 'Bento 01',
    subtitle: 'Developer Platform Bento',
    description:
      'A developer platform bento where a deploy log streams when you press Deploy, region latencies update live, and a 90-day uptime strip, install command and usage chart all respond to input. Ships composable parts.',
    blockTagline: 'Streaming deploy log, live region latency, uptime strip, usage range',
    category: 'blocks',
    blockKind: 'bento',
    files: [{ path: 'blocks/bento-01/bento-01.tsx', target: 'components/blocks/bento-01.tsx' }],
    registryDependencies: ['badge', 'button', 'toggle-group', 'animated-number', 'copy-button', 'sparkline', 'spinner'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'bento-02',
    title: 'Bento 02',
    subtitle: 'Team Collaboration Bento',
    description:
      'A team collaboration bento with live presence you can follow, a comment thread you can reply to and resolve, a kanban whose cards move by drag or arrows, integration switches and notification settings with a weekly estimate. Ships composable parts.',
    blockTagline: 'Live presence, reply and resolve, draggable kanban, integration switches',
    category: 'blocks',
    blockKind: 'bento',
    files: [{ path: 'blocks/bento-02/bento-02.tsx', target: 'components/blocks/bento-02.tsx' }],
    registryDependencies: ['avatar', 'button', 'input', 'switch', 'toggle-group', 'animated-number'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'bento-03',
    title: 'Bento 03',
    subtitle: 'Analytics Bento',
    description:
      'An analytics bento where a range toggle, segment chips and saved reports drive one shared dataset, so the visitor count, funnel and country list always add up.',
    blockTagline: 'Visitor count, segment chips, funnel, country bars, saved reports',
    category: 'blocks',
    blockKind: 'bento',
    files: [{ path: 'blocks/bento-03/bento-03.tsx', target: 'components/blocks/bento-03.tsx' }],
    registryDependencies: ['button', 'toggle-group', 'animated-number', 'sparkline'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'bento-04',
    title: 'Bento 04',
    subtitle: 'Security Compliance Bento',
    description:
      'A security and compliance bento with a live audit trail you can pause, a role permission matrix with save and discard, a 2FA adoption meter, certificate expiry countdowns with renew, and a validated access request form. Ships composable parts.',
    blockTagline: 'Pausable audit trail, access matrix, 2FA meter, certificate countdowns',
    category: 'blocks',
    blockKind: 'bento',
    files: [{ path: 'blocks/bento-04/bento-04.tsx', target: 'components/blocks/bento-04.tsx' }],
    registryDependencies: [
      'badge',
      'button',
      'checkbox',
      'field',
      'select',
      'switch',
      'table',
      'textarea',
      'toggle-group',
      'animated-number',
      'spinner',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },

  {
    name: 'pricing-04',
    title: 'Pricing 04',
    subtitle: 'Featured Glow Pricing',
    description:
      'Three-tier pricing row with a monthly/yearly toggle, an uppercase plan label, a large price with billing note, a tagline, a full-width CTA and a check-marked quota list; the featured tier gets a primary border, a top radial glow and a most-popular badge.',
    blockTagline: 'Billing toggle, featured glow, quota checklist',
    category: 'blocks',
    blockKind: 'pricing',
    files: [
      {
        path: 'blocks/pricing-04/pricing-04.tsx',
        target: 'components/blocks/pricing-04.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'pricing-05',
    title: 'Pricing 05',
    subtitle: 'Usage Pricing Calculator',
    description:
      'Usage pricing calculator with sliders for active users and build minutes, a priority support switch, and a live monthly estimate broken into line items with a volume tier note and monthly or yearly billing.',
    blockTagline: 'Usage sliders, Live estimate, Yearly billing',
    category: 'blocks',
    blockKind: 'pricing',
    files: [
      {
        path: 'blocks/pricing-05/pricing-05.tsx',
        target: 'components/blocks/pricing-05.tsx',
      },
    ],
    registryDependencies: ['animated-number', 'button', 'field', 'separator', 'slider', 'switch', 'toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'faq-07',
    title: 'FAQ 07',
    subtitle: 'Topic Index FAQ',
    description:
      'Split FAQ: a heading, lead and numbered topic index on the start side; picking a topic opens its answer in the single-open accordion on the end side.',
    blockTagline: 'Topic index, synced accordion, split layout',
    category: 'blocks',
    blockKind: 'faq',
    files: [
      {
        path: 'blocks/faq-07/faq-07.tsx',
        target: 'components/blocks/faq-07.tsx',
      },
    ],
    registryDependencies: ['accordion'],
    dependencies: [],
  },
  {
    name: 'cta-07',
    title: 'CTA 07',
    subtitle: 'Glow Border CTA',
    description:
      'Closing CTA panel wrapped in a scroll-reactive primary rim glow that widens as the section moves through the viewport, with an eyebrow badge, a two-tone serif headline, sub-copy and dual CTAs. Static glow under reduced motion.',
    blockTagline: 'Scroll-lit rim, two-tone headline, dual CTA',
    category: 'blocks',
    blockKind: 'cta',
    files: [
      {
        path: 'blocks/cta-07/cta-07.tsx',
        target: 'components/blocks/cta-07.tsx',
      },
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['motion', 'lucide-react'],
  },
  {
    name: 'hero-10',
    title: 'Hero 10',
    subtitle: 'Blurred Image Hero',
    description:
      'Bordered hero card over a blurred full-bleed image: a rocket badge, a large centered headline, sub-copy and dual CTAs that rise into place on load. Reduced-motion aware.',
    blockTagline: 'Blurred image card, centered stack, rise-in',
    category: 'blocks',
    blockKind: 'hero',
    files: [
      {
        path: 'blocks/hero-10/hero-10.tsx',
        target: 'components/blocks/hero-10.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'footer-06',
    title: 'Footer 06',
    subtitle: 'CTA Panel Footer',
    description:
      'Two-part footer: a bordered CTA panel over a rotated, blurred image with a headline, sub-copy and a wide sign-up button, above a brand block with social icons, two link columns and a hairline copyright row.',
    blockTagline: 'Image CTA panel, brand block, link columns',
    category: 'blocks',
    blockKind: 'footer',
    files: [
      {
        path: 'blocks/footer-06/footer-06.tsx',
        target: 'components/blocks/footer-06.tsx',
      },
    ],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'footer-05',
    title: 'Footer 05',
    subtitle: 'Floating Card Footer',
    description:
      'Floating card footer inset from the page edge: a brand block with mark and tagline, three link columns, and a hairline-divided legal row with copyright and a sign-off line.',
    blockTagline: 'Inset card, three columns, legal row',
    category: 'blocks',
    blockKind: 'footer',
    files: [
      {
        path: 'blocks/footer-05/footer-05.tsx',
        target: 'components/blocks/footer-05.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'status-01',
    title: 'Status 01',
    subtitle: 'Uptime Status Page',
    description:
      'Service status page: an operational banner with an inline check, a 90-day uptime grid of tooltip-backed day bars per service with a status legend, and a dated incident history where each update carries a tone-colored badge, a timestamp and a note.',
    blockTagline: 'Uptime bars, day tooltips, incident timeline',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/status-01/status-01.tsx',
        target: 'components/blocks/status-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'tooltip'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'status-02',
    title: 'Status 02',
    subtitle: 'Service Health Grid',
    description:
      'Service health cards in a responsive grid: each with a status dot, a response-time sparkline tinted by state, a status label, and an uptime and response stat pair. One service runs degraded.',
    blockTagline: 'Card grid, response sparklines, uptime stats',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/status-02/status-02.tsx',
        target: 'components/blocks/status-02.tsx',
      },
    ],
    registryDependencies: ['sparkline'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'metric-card',
    title: 'Metric Card',
    description:
      'Compact metric card with a value and unit, a tone-aware sparkline and an up / down trend line. Compound API.',
    category: 'data',
    files: [{ path: 'components/metric-card.tsx' }],
    registryDependencies: [],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'yaml-editor',
    title: 'YAML Editor',
    description:
      "Editable code field with YAML syntax highlighting from shadcn's useHighlightedCode, a line-number gutter and tab-to-indent. Controlled or uncontrolled.",
    category: 'inputs',
    files: [{ path: 'components/yaml-editor.tsx' }],
    registryDependencies: ['compose-refs', 'use-highlighted-code'],
    dependencies: [],
  },
  {
    name: 'server-card',
    title: 'Server Card',
    description:
      'Fleet of host cards, each with a status pill, region, CPU / memory / disk specs and threshold-tinted usage meters. Ships composable parts.',
    blockTagline: 'Host cards, status, usage meters',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/server-card/server-card.tsx',
        target: 'components/blocks/server-card.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'vm-table',
    title: 'VM Table',
    description:
      'Virtual-machine instance table with live status dots, size, region, IP and uptime. Self-contained parts, no table primitive required.',
    blockTagline: 'Instance table, status filter, restart',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/vm-table/vm-table.tsx',
        target: 'components/blocks/vm-table.tsx',
      },
    ],
    registryDependencies: ['button', 'toggle-group', 'table', 'empty'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'k8s-pod-table',
    title: 'Kubernetes Pod Table',
    description:
      'Kubernetes pod table with phase pills (Running, Pending, CrashLoopBackOff), ready and restart counts that flag unhealthy pods.',
    blockTagline: 'Pod phases, phase filter, restart',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/k8s-pod-table/k8s-pod-table.tsx',
        target: 'components/blocks/k8s-pod-table.tsx',
      },
    ],
    registryDependencies: ['button', 'toggle-group', 'table', 'empty'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'resource-status',
    title: 'Resource Status',
    description:
      'Statuspage-style panel: an overall banner over a list of resources, each with an operational / degraded / outage / maintenance state and uptime.',
    blockTagline: 'Statuspage, banner, uptime',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/resource-status/resource-status.tsx',
        target: 'components/blocks/resource-status.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'cluster-map',
    title: 'Cluster Map',
    description:
      'Grid heatmap of cluster nodes, each cell tinted by health and load with a hover label, plus a legend. Ships composable parts.',
    blockTagline: 'Node heatmap, details, legend',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/cluster-map/cluster-map.tsx',
        target: 'components/blocks/cluster-map.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'network-topology',
    title: 'Network Topology',
    description:
      'Coordinate-placed topology diagram: nodes with status and icons over an SVG edge layer, with animated active links. Ships composable parts.',
    blockTagline: 'Nodes, edges, animated links',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/network-topology/network-topology.tsx',
        target: 'components/blocks/network-topology.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'storage-browser',
    title: 'Storage Browser',
    description:
      'Object-storage file browser with a clickable path breadcrumb, folder and file rows, sizes and modified dates, and a details row for the selected file. Ships composable parts.',
    blockTagline: 'Object store, breadcrumb, file details',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/storage-browser/storage-browser.tsx',
        target: 'components/blocks/storage-browser.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: ['lucide-react'],
  },
  {
    name: 'log-viewer',
    title: 'Log Viewer',
    description:
      'Streaming log panel with severity-colored lines, timestamps and sources, a level filter with counts, and a Follow toggle that tails new lines and unpins when you scroll up. Ships composable parts.',
    blockTagline: 'Log stream, level filter, follow',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/log-viewer/log-viewer.tsx',
        target: 'components/blocks/log-viewer.tsx',
      },
    ],
    registryDependencies: ['toggle', 'toggle-group', 'button', 'empty'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'terminal',
    title: 'Terminal',
    description:
      'Terminal surface with a title bar, output lines and an interactive prompt input with command-history recall. Ships composable parts.',
    blockTagline: 'Prompt, output, history recall',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/terminal/terminal.tsx',
        target: 'components/blocks/terminal.tsx',
      },
    ],
    registryDependencies: [],
    dependencies: [],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'deployment-history',
    title: 'Deployment History',
    description:
      'Deployment feed on a connecting rail: version, environment and status (deployed, failed, building, rolled back) with commit and author meta.',
    blockTagline: 'Deploy feed, status, rollback',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/deployment-history/deployment-history.tsx',
        target: 'components/blocks/deployment-history.tsx',
      },
    ],
    registryDependencies: ['button', 'spinner'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'flow-canvas',
    title: 'Flow Canvas',
    description:
      'Node editor for workflows and agent pipelines, built on React Flow and themed from your tokens. A card node with icon, kind, status dot and handles, plus a dotted background, zoom controls, a minimap and a panel for your own actions. Drag to connect, select and press Delete to remove.',
    category: 'data',
    files: [{ path: 'components/flow-canvas.tsx' }],
    dependencies: ['@xyflow/react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'kanban',
    title: 'Kanban',
    description:
      'Board of columns and cards on dnd-kit: pointer and keyboard drag-and-drop across columns, a drag overlay, an empty-column hint, and one commit per move.',
    category: 'data',
    files: [{ path: 'components/kanban.tsx' }],
    registryDependencies: ['sortable', 'use-controllable-state'],
    dependencies: ['@dnd-kit/core', '@dnd-kit/sortable', '@dnd-kit/utilities', 'lucide-react'],
  },
  {
    name: 'sparkline',
    title: 'Sparkline',
    description:
      'Tiny inline chart on recharts in line, area or bar form with optional curve, last-point dot, reference line and hover tooltip. Tints with currentColor.',
    category: 'data',
    files: [{ path: 'components/sparkline.tsx' }],
    registryDependencies: [],
    dependencies: ['class-variance-authority', 'recharts'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'gauge',
    title: 'Gauge',
    description:
      'Radial SVG gauge for a single reading on a scale, with threshold bands that recolour the arc, an animated sweep and a centred value and caption. Any start and end angle, from a half circle to a full ring.',
    category: 'data',
    files: [{ path: 'components/gauge.tsx' }],
    cssVars: STATUS_CSS_VARS,
    dependencies: ['class-variance-authority'],
  },
  {
    name: 'meter',
    title: 'Meter',
    description:
      'Linear meter for how much of a limit is used, like storage or an API quota, with stacked segments, a legend and thresholds that change the colour. Unlike Progress, which tracks a task, it shows an amount against a limit.',
    category: 'data',
    files: [{ path: 'components/meter.tsx' }],
    cssVars: STATUS_CSS_VARS,
    dependencies: ['class-variance-authority'],
  },

  {
    name: 'json-viewer',
    title: 'JSON Viewer',
    description:
      'Collapsible JSON tree with typed value colors, item counts on closed nodes, long-string truncation, expand or collapse all, copy, and arrow-key navigation.',
    category: 'display',
    files: [{ path: 'components/json-viewer.tsx' }],
    registryDependencies: ['button', 'copy-button'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'diff-viewer',
    title: 'Diff Viewer',
    description:
      'Compares two versions of a text in one column or side by side, marks the changed words inside an edited line, folds long unchanged runs behind a button and counts additions and removals.',
    category: 'display',
    files: [{ path: 'components/diff-viewer.tsx' }],
    registryDependencies: ['segmented-control', 'use-controllable-state'],
    dependencies: ['diff', 'lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'cron-editor',
    title: 'Cron Editor',
    description:
      'Visual cron builder kept in sync with the raw expression. Presets, per-field modes, validation, a plain-English preview, and the next run times.',
    category: 'inputs',
    files: [{ path: 'components/cron-editor.tsx' }],
    registryDependencies: ['button', 'field', 'input', 'native-select', 'use-controllable-state'],
    dependencies: ['class-variance-authority', 'croner', 'cronstrue'],
  },
  {
    name: 'country-select',
    title: 'Country Select',
    description:
      'Searchable country picker with flag emoji, pinned countries, optional dial codes, and single or multiple selection. Search by name or ISO code.',
    category: 'inputs',
    files: [{ path: 'components/country-select.tsx' }],
    registryDependencies: ['button', 'command', 'popover', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'command-palette',
    title: 'Command Palette',
    description:
      'Keyboard-first command menu with a platform shortcut, nested pages, remembered recents and shortcut hints on each row.',
    category: 'navigation',
    files: [{ path: 'components/command-palette.tsx' }],
    registryDependencies: ['command', 'kbd', 'button', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'location-picker',
    title: 'Location Picker',
    description:
      'Map for choosing a point: click or drag the pin, search for a place with arrow-key results, or use the visitor’s location. Built on MapLibre with free OpenStreetMap tiles and the Photon geocoder, no key needed; swap either for your own. The map follows your light or dark theme and loads only when it renders.',
    category: 'pickers',
    files: [{ path: 'components/location-picker.tsx' }],
    registryDependencies: ['button', 'input-group', 'spinner', 'use-controllable-state'],
    dependencies: ['lucide-react', 'maplibre-gl', 'zod'],
  },
  {
    name: 'address-input',
    title: 'Address Input',
    description:
      'Postal address field group that follows the selected country: which fields appear, the order they sit in, and what they are called.',
    category: 'inputs',
    files: [{ path: 'components/address-input.tsx' }],
    registryDependencies: ['field', 'input', 'country-select', 'use-controllable-state'],
    dependencies: [],
  },
  {
    name: 'credit-card-input',
    title: 'Credit Card Input',
    description:
      'Card number, expiry, and CVC in one row with brand detection, per-brand grouping, Luhn and expiry validation, and auto-advance between fields.',
    category: 'inputs',
    files: [{ path: 'components/credit-card-input.tsx' }],
    registryDependencies: ['input', 'compose-refs'],
    dependencies: ['card-validator', 'lucide-react'],
  },
  {
    name: 'emoji-picker',
    title: 'Emoji Picker',
    description:
      'Emoji picker on frimousse: the full emoji set by category, search, skin tones, keyboard navigation and a hover preview.',
    category: 'pickers',
    files: [{ path: 'components/emoji-picker.tsx' }],
    registryDependencies: [],
    dependencies: ['frimousse', 'lucide-react'],
  },
  {
    name: 'avatar-upload',
    title: 'Avatar Upload',
    description:
      'Click or drop an image, crop it to a circle or square with zoom, and preview the result. Initials fallback, size and type limits, remove control.',
    category: 'files',
    files: [{ path: 'components/avatar-upload.tsx' }],
    registryDependencies: ['button', 'dialog', 'image-cropper', 'format-bytes'],
    dependencies: ['lucide-react', 'react-dropzone'],
  },
  {
    name: 'settings-01',
    title: 'Settings 01',
    subtitle: 'Account Settings Page',
    description:
      'Account settings page with a sticky section nav, card sections with label/control rows that stack on mobile, dirty-aware Save/Cancel footers, and a Danger zone with an alert-dialog confirm. Ships composable parts.',
    blockTagline: 'Section nav, label/control rows, danger zone confirm',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/settings-01/settings-01.tsx',
        target: 'components/blocks/settings-01.tsx',
      },
    ],
    registryDependencies: [
      'alert-dialog',
      'avatar',
      'badge',
      'button',
      'field',
      'input',
      'input-group',
      'select',
      'textarea',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'settings-02',
    title: 'Settings 02',
    subtitle: 'Security Settings Tabs',
    description:
      'Security and notifications settings in tabs: change password with strength meter, two-factor toggle, revocable session list, and grouped notification switches under a Pause all master. Ships composable parts.',
    blockTagline: 'Password + 2FA, active sessions, pause all switches',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/settings-02/settings-02.tsx',
        target: 'components/blocks/settings-02.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'field', 'password-input', 'switch', 'tabs', 'alert-dialog', 'spinner'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'members-01',
    title: 'Members 01',
    subtitle: 'Team Members Manager',
    description:
      'Team members management: live search, inline role select, status badges, row actions menu, a pending-invites list with resend/revoke, and an invite dialog that validates emails as tags. Ships composable parts.',
    blockTagline: 'Live search, inline roles, invite dialog',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/members-01/members-01.tsx',
        target: 'components/blocks/members-01.tsx',
      },
    ],
    registryDependencies: [
      'avatar',
      'badge',
      'button',
      'dialog',
      'dropdown-menu',
      'field',
      'input-group',
      'select',
      'table',
      'tag-input',
      'alert-dialog',
      'empty',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'onboarding-01',
    title: 'Onboarding 01',
    subtitle: 'Onboarding Wizard',
    description:
      'Four-step setup wizard on the Stepper: controlled or uncontrolled step, per-step validation gating Continue, Skip, Back, a Finish that fires onComplete, and a fade between steps. Ships composable parts.',
    blockTagline: 'Stepper header, gated Continue, done state',
    category: 'blocks',
    blockKind: 'saas',
    files: [
      {
        path: 'blocks/onboarding-01/onboarding-01.tsx',
        target: 'components/blocks/onboarding-01.tsx',
      },
    ],
    registryDependencies: [
      'button',
      'card',
      'field',
      'input',
      'input-group',
      'progress',
      'radio-group',
      'select',
      'stepper',
      'switch',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'coming-soon-01',
    title: 'Coming Soon 01',
    subtitle: 'Countdown Coming Soon',
    description:
      'Full-viewport launch page with a live countdown, an email notify form that shows an inline success state, and a GitHub link in the footer. Ships composable parts.',
    blockTagline: 'Countdown, notify form, inline success',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/coming-soon-01/coming-soon-01.tsx',
        target: 'components/blocks/coming-soon-01.tsx',
      },
    ],
    registryDependencies: ['button', 'countdown-timer', 'field', 'input'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'coming-soon-02',
    title: 'Coming Soon 02',
    subtitle: 'Sparkle Coming Soon',
    description:
      'Full-viewport launch teaser: a pill badge, a word-by-word serif headline, sub-copy and an email notify form with inline validation and a confirmation, above a glowing horizon of sparkles with a rounded planet edge. Motion respects reduced-motion.',
    blockTagline: 'Word reveal, notify form, sparkle horizon',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/coming-soon-02/coming-soon-02.tsx',
        target: 'components/blocks/coming-soon-02.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'field', 'input', 'sparkles'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'maintenance-01',
    title: 'Maintenance 01',
    subtitle: 'Scheduled Maintenance Page',
    description:
      'Scheduled maintenance page with a pulsing status dot, window card showing start, expected return and migration progress, a notify-me popover with email validation, a status page link and a timestamped updates list. Ships composable parts.',
    blockTagline: 'Window progress, notify popover, update log',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/maintenance-01/maintenance-01.tsx',
        target: 'components/blocks/maintenance-01.tsx',
      },
    ],
    registryDependencies: ['button', 'field', 'input', 'popover'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'maintenance-02',
    title: 'Maintenance 02',
    subtitle: 'Offline Maintenance Page',
    description:
      'Full-viewport offline page with a blurred primary glow and a sparkle field behind a pill badge, a word-by-word serif headline, a short status message and a spinner line. Message area is a live region.',
    blockTagline: 'Sparkle backdrop, word reveal, spinner status',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/maintenance-02/maintenance-02.tsx',
        target: 'components/blocks/maintenance-02.tsx',
      },
    ],
    registryDependencies: ['badge', 'sparkles', 'spinner'],
    dependencies: [],
  },
  {
    name: 'error-01',
    title: 'Error 01',
    subtitle: 'Server Error Page',
    description:
      '500 page with a retry action, home link, collapsible technical details (request id, timestamp, copy button) and a system status line. Ships composable parts.',
    blockTagline: 'Retry + home, collapsible details, status line',
    category: 'blocks',
    blockKind: 'not-found',
    files: [
      {
        path: 'blocks/error-01/error-01.tsx',
        target: 'components/blocks/error-01.tsx',
      },
    ],
    registryDependencies: ['button', 'collapsible', 'copy-button', 'spinner'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'team-01',
    title: 'Team 01',
    subtitle: 'Meet the Team',
    description:
      'Team section with a serif headline, a department filter, a grid of members with portraits or initials, roles, bios and GitHub links, and a hiring footer. Ships composable parts.',
    blockTagline: 'Department filter, portrait grid, hiring footer',
    category: 'blocks',
    blockKind: 'team',
    files: [
      {
        path: 'blocks/team-01/team-01.tsx',
        target: 'components/blocks/team-01.tsx',
      },
    ],
    registryDependencies: ['toggle-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'team-02',
    title: 'Team 02',
    subtitle: 'Team Profiles with Skills',
    description:
      'Single-profile experience section: a four-up metric strip, a bio card with a grid-pattern backdrop, and a competencies card that ends in three pause-on-hover marquee rows of skill chips with edge fades. Every element rises in on scroll and respects reduced-motion.',
    blockTagline: 'Metric strip, profile card, skills marquee',
    category: 'blocks',
    blockKind: 'team',
    files: [
      {
        path: 'blocks/team-02/team-02.tsx',
        target: 'components/blocks/team-02.tsx',
      },
    ],
    registryDependencies: ['badge', 'marquee'],
  },
  {
    name: 'team-03',
    title: 'Team 03',
    subtitle: 'Distributed Team Directory',
    description:
      'Distributed team directory grouped by department, showing each person’s live local time and whether they are inside working hours, with a department filter and a sort by time zone.',
    blockTagline: 'Live local times, Department filter, Sort by time zone',
    category: 'blocks',
    blockKind: 'team',
    files: [
      {
        path: 'blocks/team-03/team-03.tsx',
        target: 'components/blocks/team-03.tsx',
      },
    ],
    registryDependencies: ['avatar', 'button', 'toggle-group', 'tooltip'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'stats-01',
    title: 'Stats 01',
    subtitle: 'Count Up Stats',
    description:
      'Metrics band with four large numbers that count up on scroll, labels, optional deltas, and a two-column header on large screens. Ships composable parts.',
    blockTagline: 'Counts up in view, bordered row, two-column on lg',
    category: 'blocks',
    blockKind: 'stats',
    files: [
      {
        path: 'blocks/stats-01/stats-01.tsx',
        target: 'components/blocks/stats-01.tsx',
      },
    ],
    registryDependencies: ['animated-number'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'stats-02',
    title: 'Stats 02',
    subtitle: 'Stats with Sparklines',
    description:
      'Four metric tiles with a 4w, 12w or 52w range toggle that swaps each figure, trend chip and sparkline; one metric trends the wrong way.',
    blockTagline: 'Range toggle, sparkline each, trend chips',
    category: 'blocks',
    blockKind: 'stats',
    files: [
      {
        path: 'blocks/stats-02/stats-02.tsx',
        target: 'components/blocks/stats-02.tsx',
      },
    ],
    registryDependencies: ['sparkline', 'toggle-group'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'stats-03',
    title: 'Stats 03',
    subtitle: 'Stats with Targets',
    description:
      'Split stats section: a short growth story on one side, four metrics tracked against their targets on the other. Bars fill from zero on load and a Quarter / Year toggle swaps the figures.',
    blockTagline: 'Growth story, Progress to target, Quarter or year',
    category: 'blocks',
    blockKind: 'stats',
    files: [
      {
        path: 'blocks/stats-03/stats-03.tsx',
        target: 'components/blocks/stats-03.tsx',
      },
    ],
    registryDependencies: ['progress', 'toggle-group'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'cookie-consent',
    title: 'Cookie Consent',
    description:
      'Floating consent banner with per-category switches, accept, reject, and save actions, and a choice persisted in localStorage. Ships composable parts.',
    blockTagline: 'Per-category switches, persists choice, fixed or absolute',
    category: 'blocks',
    blockKind: 'widgets',
    files: [
      {
        path: 'blocks/cookie-consent/cookie-consent.tsx',
        target: 'components/blocks/cookie-consent.tsx',
      },
    ],
    registryDependencies: ['button', 'field', 'switch'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'changelog-01',
    title: 'Changelog 01',
    subtitle: 'Changelog Timeline',
    description:
      'Release notes with a sticky date rail, version badges, New / Improved / Fixed tags, a subscribe button, and a filter that narrows entries. Ships composable parts.',
    blockTagline: 'Sticky date rail, tag filter, version badges',
    category: 'blocks',
    blockKind: 'changelog',
    files: [
      {
        path: 'blocks/changelog-01/changelog-01.tsx',
        target: 'components/blocks/changelog-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'field', 'input', 'popover', 'toggle-group', 'use-controllable-state'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'changelog-02',
    title: 'Changelog 02',
    subtitle: 'Public Roadmap Board',
    description:
      'Public roadmap board with Now, Next and Later columns. Every item can be upvoted, the board sorts by votes or by date, and on small screens tabs pick the column.',
    blockTagline: 'Now, Next, Later, Upvotes, Sort by votes',
    category: 'blocks',
    blockKind: 'changelog',
    files: [
      {
        path: 'blocks/changelog-02/changelog-02.tsx',
        target: 'components/blocks/changelog-02.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'tabs', 'toggle-group'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'changelog-03',
    title: 'Changelog 03',
    subtitle: 'Monthly Changelog Digest',
    description:
      'Dense changelog grouped by month, one line per change with its date, type and product area. Tabs filter by type with live counts, and older months load one at a time.',
    blockTagline: 'Grouped by month, type filter, load older',
    category: 'blocks',
    blockKind: 'changelog',
    files: [
      {
        path: 'blocks/changelog-03/changelog-03.tsx',
        target: 'components/blocks/changelog-03.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'tabs'],
  },
  {
    name: 'not-found-02',
    title: 'Not Found 02',
    subtitle: 'Framed 404 Page',
    description:
      'A 404 page framed by side rails, with a photo, an error code, a home link and a band of popular pages. Ships composable parts.',
    blockTagline: 'Framed rails, photo, popular pages',
    category: 'blocks',
    blockKind: 'not-found',
    files: [{ path: 'blocks/not-found-02/not-found-02.tsx', target: 'components/blocks/not-found-02.tsx' }],
    registryDependencies: ['button'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'page-header-01',
    title: 'Page Header 01',
    subtitle: 'Detail Page Header',
    description:
      'Detail page header with a breadcrumb that collapses on small screens, a status badge, owner and contributor meta, and Share, Edit and overflow actions. Share copies the link, Edit renames in place, Archive locks the page until restored and Delete can be undone. Ships composable parts.',
    blockTagline: 'Collapsing breadcrumb, status badge, copy link, archive and restore',
    category: 'blocks',
    blockKind: 'page-header',
    files: [{ path: 'blocks/page-header-01/page-header-01.tsx', target: 'components/blocks/page-header-01.tsx' }],
    registryDependencies: ['avatar', 'badge', 'breadcrumb', 'button', 'dropdown-menu', 'empty', 'field', 'input'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'page-header-02',
    title: 'Page Header 02',
    subtitle: 'Tabbed Page Header',
    description:
      'Workspace header with a primary action and line tabs for Overview, Members, Billing and Settings, kept in sync with the URL hash. Inviting someone updates the member count and the billing total, and renaming the workspace updates the title. Ships composable parts.',
    blockTagline: 'Line tabs, URL hash sync, live member count',
    category: 'blocks',
    blockKind: 'page-header',
    files: [{ path: 'blocks/page-header-02/page-header-02.tsx', target: 'components/blocks/page-header-02.tsx' }],
    registryDependencies: ['avatar', 'badge', 'button', 'field', 'input', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'page-header-03',
    title: 'Page Header 03',
    subtitle: 'Filter Toolbar Page Header',
    description:
      'Invoice list header with a live count, a New invoice dialog and a toolbar for search, status filter, sort and list or grid layout. Shows an empty result with Clear filters when nothing matches. Ships composable parts.',
    blockTagline: 'Search, status filter, sort, list or grid',
    category: 'blocks',
    blockKind: 'page-header',
    files: [{ path: 'blocks/page-header-03/page-header-03.tsx', target: 'components/blocks/page-header-03.tsx' }],
    registryDependencies: [
      'badge',
      'button',
      'dialog',
      'empty',
      'field',
      'input',
      'input-group',
      'select',
      'toggle-group',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'page-header-04',
    title: 'Page Header 04',
    subtitle: 'Analytics Page Header',
    description:
      'Analytics header with a 7, 30 or 90 day range and CSV export, above a strip of four metrics with animated values, sparklines and change chips colored by whether the change is good or bad. Ships composable parts.',
    blockTagline: 'Date range, CSV export, metric strip, sparklines',
    category: 'blocks',
    blockKind: 'page-header',
    files: [{ path: 'blocks/page-header-04/page-header-04.tsx', target: 'components/blocks/page-header-04.tsx' }],
    registryDependencies: ['animated-number', 'sparkline', 'button', 'toggle-group'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },

  {
    name: 'empty-state-01',
    title: 'Empty State 01',
    subtitle: 'First-Run Empty State',
    description:
      'A first-run projects panel. Create a project with a validated name or import a GitHub repo, and the list replaces the empty state.',
    blockTagline: 'First run, validated create dialog, GitHub import, getting-started tips',
    category: 'blocks',
    blockKind: 'empty-state',
    files: [{ path: 'blocks/empty-state-01/empty-state-01.tsx', target: 'components/blocks/empty-state-01.tsx' }],
    registryDependencies: ['badge', 'button', 'dialog', 'empty', 'field', 'input', 'radio-group'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'empty-state-02',
    title: 'Empty State 02',
    subtitle: 'No Results Empty State',
    description:
      'A customer list with search and plan and status filters. When nothing matches, it repeats the query, says how many matches the filters hide, suggests close matches and offers to clear filters.',
    blockTagline: 'Echoed query, hidden match count, did you mean, clear filters',
    category: 'blocks',
    blockKind: 'empty-state',
    files: [{ path: 'blocks/empty-state-02/empty-state-02.tsx', target: 'components/blocks/empty-state-02.tsx' }],
    registryDependencies: ['badge', 'button', 'empty', 'input-group', 'toggle-group'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'empty-state-03',
    title: 'Empty State 03',
    subtitle: 'Load Error Empty State',
    description:
      'A deployments panel that failed to load, with a copyable error reference and a support link. Try again shows loading rows, fails once more, then loads the data.',
    blockTagline: 'Error reference, copy button, retry with skeletons, contact support',
    category: 'blocks',
    blockKind: 'empty-state',
    files: [{ path: 'blocks/empty-state-03/empty-state-03.tsx', target: 'components/blocks/empty-state-03.tsx' }],
    registryDependencies: ['badge', 'button', 'empty', 'skeleton', 'copy-button'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'empty-state-04',
    title: 'Empty State 04',
    subtitle: 'Invite Members Empty State',
    description:
      'A members panel with an invite form inside the empty state. Invites are validated and listed as pending, and revoking the last one brings the empty state back.',
    blockTagline: 'Inline invite form, role select, several emails, pending list, revoke',
    category: 'blocks',
    blockKind: 'empty-state',
    files: [{ path: 'blocks/empty-state-04/empty-state-04.tsx', target: 'components/blocks/empty-state-04.tsx' }],
    registryDependencies: ['avatar', 'badge', 'button', 'empty', 'field', 'input', 'select'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'search-01',
    title: 'Search 01',
    subtitle: 'Faceted Docs Search',
    description:
      'Docs search with type, product area and date facets whose counts reflect the other active filters, removable filter chips and relevance or newest sorting. Ships composable parts.',
    blockTagline: 'Live facet counts, filter chips, highlighted matches, mobile filter sheet',
    category: 'blocks',
    blockKind: 'search',
    files: [{ path: 'blocks/search-01/search-01.tsx', target: 'components/blocks/search-01.tsx' }],
    registryDependencies: [
      'badge',
      'button',
      'checkbox',
      'empty',
      'input-group',
      'radio-group',
      'sheet',
      'toggle-group',
    ],
    dependencies: ['lucide-react'],
  },
  {
    name: 'search-02',
    title: 'Search 02',
    subtitle: 'Search Suggestions Dropdown',
    description:
      'Search field with a suggestion dropdown: recent and popular searches when empty, matching pages and people while typing. Slash focuses it and the arrow keys move through results.',
    blockTagline: 'Slash to focus, arrow keys, removable recents, grouped suggestions',
    category: 'blocks',
    blockKind: 'search',
    files: [{ path: 'blocks/search-02/search-02.tsx', target: 'components/blocks/search-02.tsx' }],
    registryDependencies: ['avatar', 'input-group', 'kbd'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'search-03',
    title: 'Search 03',
    subtitle: 'Search Results Page',
    description:
      'Search results page with type tabs and counts, results laid out for docs, people and files, a spelling correction when nothing matches, and paged loading.',
    blockTagline: 'Type tabs with counts, did you mean, show more',
    category: 'blocks',
    blockKind: 'search',
    files: [{ path: 'blocks/search-03/search-03.tsx', target: 'components/blocks/search-03.tsx' }],
    registryDependencies: ['avatar', 'button', 'empty', 'input-group', 'tabs'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'search-04',
    title: 'Search 04',
    subtitle: 'Help Center Search',
    description:
      'Help center search section with popular topics that fill the query, live matching articles as you type, and a category index when the field is empty.',
    blockTagline: 'Popular topics, live results, category index, support fallback',
    category: 'blocks',
    blockKind: 'search',
    files: [{ path: 'blocks/search-04/search-04.tsx', target: 'components/blocks/search-04.tsx' }],
    registryDependencies: ['button', 'empty', 'input-group'],
    dependencies: ['lucide-react'],
  },

  {
    name: 'survey-01',
    title: 'Survey 01',
    subtitle: 'NPS Survey',
    description:
      'NPS card built on Questionnaire: a 0 to 10 scale with number-key shortcuts, then a required follow-up question that changes with the score. Submitting shows the score with a Change answer action. Ships composable parts.',
    blockTagline: 'NPS scale, number-key shortcuts, follow-up by score, change answer',
    category: 'blocks',
    blockKind: 'survey',
    files: [{ path: 'blocks/survey-01/survey-01.tsx', target: 'components/blocks/survey-01.tsx' }],
    registryDependencies: ['button', 'kbd', 'questionnaire'],
    dependencies: ['@shadcn/react', 'lucide-react'],
  },
  {
    name: 'survey-02',
    title: 'Survey 02',
    subtitle: 'Feedback Survey',
    description:
      'Four-question feedback card built on the Questionnaire: single choice, pick up to 3, a 1 to 5 rating and an optional comment you can skip. Required questions validate inline, and a review step lets you edit any answer before submitting.',
    blockTagline: 'Progress bar, pick up to 3, 1 to 5 rating, skip, review and edit',
    category: 'blocks',
    blockKind: 'survey',
    files: [{ path: 'blocks/survey-02/survey-02.tsx', target: 'components/blocks/survey-02.tsx' }],
    registryDependencies: ['button', 'questionnaire'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'survey-03',
    title: 'Survey 03',
    subtitle: 'Cancellation Survey',
    description:
      'Plan card with a cancellation survey in a dialog, built on Questionnaire. The reason you pick decides the follow-up step (a discount, a pause or a feedback question), and the card shows the result with an undo.',
    blockTagline: 'Cancel reason, retention offer, pause plan, undo',
    category: 'blocks',
    blockKind: 'survey',
    files: [{ path: 'blocks/survey-03/survey-03.tsx', target: 'components/blocks/survey-03.tsx' }],
    registryDependencies: ['badge', 'button', 'dialog', 'questionnaire'],
  },
  {
    name: 'survey-04',
    title: 'Survey 04',
    subtitle: 'Conversational Survey',
    description:
      'Full-height survey that shows one question per screen, with letter-key answers, Enter to continue and a thin progress bar. One answer skips a later question, and the flow ends on a personal thank-you with a restart.',
    blockTagline: 'One question per screen, letter keys, branching, progress bar',
    category: 'blocks',
    blockKind: 'survey',
    files: [{ path: 'blocks/survey-04/survey-04.tsx', target: 'components/blocks/survey-04.tsx' }],
    registryDependencies: ['button', 'kbd', 'questionnaire'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'chart-01',
    title: 'Chart 01',
    subtitle: 'Revenue Bar Chart',
    description:
      'Monthly revenue bar chart by plan with a year select, a stacked or grouped toggle, totals above the bars and a summary line computed from the data.',
    blockTagline: 'Year select, stacked or grouped bars, bar totals, computed summary',
    category: 'blocks',
    blockKind: 'charts',
    files: [{ path: 'blocks/chart-01/chart-01.tsx', target: 'components/blocks/chart-01.tsx' }],
    registryDependencies: ['card', 'chart', 'direction', 'select', 'toggle-group'],
    dependencies: ['recharts'],
    docs: "Charts run on recharts via the shadcn chart primitive. Give ChartContainer's parent an explicit height, and update chartConfig's keys when you swap in real data.",
  },
  {
    name: 'chart-02',
    title: 'Chart 02',
    subtitle: 'Traffic Area Chart',
    description:
      'Traffic area charts for visitors and signups with a 7, 30 or 90 day range, legend cards that turn each series on or off, and a crosshair tooltip shared across both panels.',
    blockTagline: 'Range toggle, series toggles, shared crosshair, period deltas',
    category: 'blocks',
    blockKind: 'charts',
    files: [{ path: 'blocks/chart-02/chart-02.tsx', target: 'components/blocks/chart-02.tsx' }],
    registryDependencies: ['card', 'chart', 'direction', 'toggle-group'],
    dependencies: ['recharts', 'lucide-react'],
    docs: "Charts run on recharts via the shadcn chart primitive. Give ChartContainer's parent an explicit height, and update chartConfig's keys when you swap in real data.",
  },
  {
    name: 'chart-03',
    title: 'Chart 03',
    subtitle: 'Channel Donut Chart',
    description:
      'Revenue by channel donut with the total in the centre and a ranked list of value, share and change. Hovering a row highlights its slice and hovering a slice highlights its row.',
    blockTagline: 'Donut with centre total, ranked legend, linked hover, period toggle',
    category: 'blocks',
    blockKind: 'charts',
    files: [{ path: 'blocks/chart-03/chart-03.tsx', target: 'components/blocks/chart-03.tsx' }],
    registryDependencies: ['card', 'chart', 'direction', 'toggle-group'],
    dependencies: ['recharts', 'lucide-react'],
    docs: "Charts run on recharts via the shadcn chart primitive. Give ChartContainer's parent an explicit height, and update chartConfig's keys when you swap in real data.",
  },
  {
    name: 'chart-04',
    title: 'Chart 04',
    subtitle: 'Conversion Funnel Chart',
    description:
      'Signup funnel from visited to subscribed, showing the count, share of visitors, step conversion and drop-off at each step, with an All, Organic or Paid segment toggle.',
    blockTagline: 'Funnel bars, step conversion, drop-off, segment toggle',
    category: 'blocks',
    blockKind: 'charts',
    files: [{ path: 'blocks/chart-04/chart-04.tsx', target: 'components/blocks/chart-04.tsx' }],
    registryDependencies: ['card', 'toggle-group', 'tooltip'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'chat-01',
    title: 'Chat 01',
    subtitle: 'Two-Pane Messenger',
    description:
      'Messenger with a searchable conversation list, unread counts that clear when opened, and a thread that sticks to the newest message, with attachments and an emoji picker in the composer. On phones the list and thread become two screens. Ships composable parts.',
    blockTagline: 'Searchable conversations, unread counts, attachments, emoji',
    category: 'blocks',
    blockKind: 'chat',
    files: [{ path: 'blocks/chat-01/chat-01.tsx', target: 'components/blocks/chat-01.tsx' }],
    registryDependencies: [
      'avatar',
      'badge',
      'button',
      'emoji-picker',
      'empty',
      'input-group',
      'item',
      'popover',
      'format-bytes',
    ],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'chat-02',
    title: 'Chat 02',
    subtitle: 'Support Chat Widget',
    description:
      'Floating support widget with the typical reply time, quick replies, an agent that answers a few topics after a typing indicator, and a rating when the conversation ends. Ships composable parts.',
    blockTagline: 'Launcher, quick replies, typing indicator, end-of-chat rating',
    category: 'blocks',
    blockKind: 'chat',
    files: [{ path: 'blocks/chat-02/chat-02.tsx', target: 'components/blocks/chat-02.tsx' }],
    registryDependencies: ['avatar', 'badge', 'button', 'input-group', 'rating', 'use-controllable-state'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'chat-03',
    title: 'Chat 03',
    subtitle: 'Team Channel with Threads',
    description:
      'Team channel with emoji reactions, a pinned message, @mentions in the composer, and replies that open in a side thread with its own composer. Ships composable parts.',
    blockTagline: 'Reactions, reply threads, mentions, pinned message',
    category: 'blocks',
    blockKind: 'chat',
    files: [{ path: 'blocks/chat-03/chat-03.tsx', target: 'components/blocks/chat-03.tsx' }],
    registryDependencies: ['avatar', 'button', 'mention-input', 'popover', 'toggle'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'chat-04',
    title: 'Chat 04',
    subtitle: 'Shared Inbox',
    description:
      'Shared customer inbox with Open, Snoozed and Closed tabs, an assignee filter, internal notes in the composer, saved replies, and snooze and close actions that move conversations between tabs. Ships composable parts.',
    blockTagline: 'Status tabs, assignee filter, internal notes, saved replies',
    category: 'blocks',
    blockKind: 'chat',
    files: [{ path: 'blocks/chat-04/chat-04.tsx', target: 'components/blocks/chat-04.tsx' }],
    registryDependencies: ['avatar', 'button', 'dropdown-menu', 'empty', 'input-group', 'item', 'tabs', 'toggle-group'],
    dependencies: ['class-variance-authority', 'lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },

  {
    name: 'env-editor',
    title: 'Env Variables Editor',
    description:
      'Environment variables editor with masked secrets, copy, per-environment chips, .env import, key validation, and unsaved-change tracking. Ships composable parts.',
    blockTagline: 'Masked secrets, .env import, key validation',
    category: 'blocks',
    blockKind: 'cloud',
    files: [
      {
        path: 'blocks/env-editor/env-editor.tsx',
        target: 'components/blocks/env-editor.tsx',
      },
    ],
    registryDependencies: [
      'badge',
      'button',
      'copy-button',
      'dialog',
      'field',
      'input',
      'input-group',
      'textarea',
      'empty',
      'toggle-group',
    ],
    dependencies: ['class-variance-authority', 'lucide-react'],
  },
  {
    name: 'prompt-input',
    title: 'Prompt Input',
    description:
      'Chat composer with an auto-growing textarea, Enter to send, attachments, a model picker, and a Stop button while streaming. Ships composable parts.',
    blockTagline: 'Auto-grow textarea, attachments, model picker',
    category: 'blocks',
    blockKind: 'ai',
    files: [
      {
        path: 'blocks/prompt-input/prompt-input.tsx',
        target: 'components/blocks/prompt-input.tsx',
      },
    ],
    registryDependencies: ['button', 'dropdown-menu', 'format-bytes'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'message-thread',
    title: 'Message Thread',
    description:
      'Message list that follows streaming output, with tool calls, reasoning, sources, hover actions, typing dots, and a streaming cursor. Ships composable parts.',
    blockTagline: 'Sticks to bottom, tool calls, streaming cursor',
    category: 'blocks',
    blockKind: 'ai',
    files: [
      {
        path: 'blocks/message-thread/message-thread.tsx',
        target: 'components/blocks/message-thread.tsx',
      },
    ],
    registryDependencies: ['button', 'collapsible', 'copy-button'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'ai-chat-01',
    title: 'AI Chat 01',
    subtitle: 'AI Chat with History',
    description:
      'Full chat screen: grouped history sidebar that collapses to a sheet, top bar with model badge, streaming thread, and pinned composer. Ships composable parts.',
    blockTagline: 'History sidebar, streaming replies, Stop cancels',
    category: 'blocks',
    blockKind: 'ai',
    files: [
      {
        path: 'blocks/ai-chat-01/ai-chat-01.tsx',
        target: 'components/blocks/ai-chat-01.tsx',
      },
    ],
    registryDependencies: ['badge', 'button', 'dropdown-menu', 'input-group', 'sheet', 'alert-dialog'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'use-controllable-state',
    title: 'useControllableState',
    description:
      'A value that is controlled through a prop or kept internally, with one setter that updates either and reports the change. The pattern behind value and defaultValue.',
    category: 'utilities',
    files: [{ path: 'hooks/use-controllable-state.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'use-reduced-motion',
    title: 'useReducedMotion',
    description:
      'Live prefers-reduced-motion match without an animation library. Renders false on the server, so hydration never mismatches, and updates when the setting changes.',
    category: 'utilities',
    files: [{ path: 'hooks/use-reduced-motion.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'compose-refs',
    title: 'composeRefs',
    description:
      'Merges several refs into one callback ref, so a part can keep its own ref and still forward the element. Returns React 19 ref cleanups.',
    category: 'utilities',
    files: [{ path: 'lib/compose-refs.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'format-bytes',
    title: 'formatBytes',
    description:
      'Human-readable file sizes in binary steps, such as 1.5 KB or 12.0 MB, for upload lists and storage meters.',
    category: 'utilities',
    files: [{ path: 'lib/format-bytes.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'hijri-calendar',
    title: 'hijriCalendar',
    description:
      'The Umm al-Qura Hijri calendar for the date, date range and date time pickers, or for shadcn Calendar on its own. Months, weekdays and the trigger label switch to Hijri while values stay plain Dates.',
    category: 'utilities',
    files: [{ path: 'lib/hijri-calendar.ts' }],
    registryDependencies: [],
    dependencies: ['@daypicker/hijri', 'react-day-picker'],
  },
  {
    name: 'use-media-query',
    title: 'useMediaQuery',
    description:
      'Live match for any CSS media query, like a breakpoint, dark mode or a touch screen. Renders a fixed value on the server so hydration never mismatches, then follows the real match.',
    category: 'utilities',
    files: [{ path: 'hooks/use-media-query.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'use-debounce',
    title: 'useDebounce',
    description:
      'useDebouncedValue holds a value back until it stops changing, for search as you type. useDebouncedCallback returns a stable function with cancel and flush, for autosave.',
    category: 'utilities',
    files: [{ path: 'hooks/use-debounce.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'use-copy-to-clipboard',
    title: 'useCopyToClipboard',
    description:
      'Copies text and reports copied for a moment, so a copy button can swap to a check mark. Returns false instead of throwing when the browser refuses.',
    category: 'utilities',
    files: [{ path: 'hooks/use-copy-to-clipboard.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'description-list',
    title: 'Description List',
    description:
      'Label and value pairs for detail pages, like an invoice, a user or a server. Terms sit beside their values when there is room and stack on narrow screens, with optional columns, dividers and icons.',
    category: 'data',
    files: [{ path: 'components/description-list.tsx' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'theme-toggle',
    title: 'Theme Toggle',
    description:
      'Light and dark mode controls on next-themes: a one-click toggle, a Light / Dark / System menu, and a three-way switcher with arrow-key support. Icons swap with CSS, so the button is right before hydration.',
    category: 'navigation',
    files: [{ path: 'components/theme-toggle.tsx' }],
    registryDependencies: ['button', 'dropdown-menu'],
    dependencies: ['lucide-react', 'next-themes'],
    docs: 'Wrap your app in ThemeProvider from next-themes with attribute="class", as in the shadcn dark mode guide.',
  },
  {
    name: 'language-switcher',
    title: 'Language Switcher',
    description:
      'Locale menu that lists each language in its own script, with the translated name beside it. The trigger shows the name, the short code or just an icon, and changes report the text direction so the page can flip to RTL.',
    category: 'navigation',
    files: [{ path: 'components/language-switcher.tsx' }],
    registryDependencies: ['button', 'dropdown-menu', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'date-time-picker',
    title: 'Date Time Picker',
    description:
      'One field for a day and a time: a calendar beside hour and minute columns, with an AM/PM column on a 12-hour clock. Picking a day keeps the time, minutes snap to a step, and the value is a single Date.',
    category: 'pickers',
    files: [{ path: 'components/date-time-picker.tsx' }],
    registryDependencies: ['button', 'calendar', 'popover', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'masked-input',
    title: 'Masked Input',
    description:
      'A shadcn Input that formats as you type, for IBANs, postcodes, dates, licence plates or your own pattern. Reports the masked text, the bare characters and whether the mask is complete. Ships presets for common formats.',
    category: 'inputs',
    files: [{ path: 'components/masked-input.tsx' }],
    registryDependencies: ['input', 'compose-refs'],
    dependencies: ['@react-input/mask'],
  },
  {
    name: 'filter-builder',
    title: 'Filter Builder',
    description:
      'A Linear-style filter bar for lists and tables: pick a field, then an option, and get a chip with an operator menu and a value editor. Handles options, multi-select, text, number ranges and date ranges, keeps every filter in one array you can save to the URL, and ships applyFilters for client-side lists.',
    category: 'inputs',
    files: [{ path: 'components/filter-builder.tsx' }],
    registryDependencies: [
      'button',
      'calendar',
      'command',
      'dropdown-menu',
      'input',
      'popover',
      'use-controllable-state',
    ],
    dependencies: ['lucide-react'],
  },
  {
    name: 'markdown',
    title: 'Markdown',
    description:
      'Renders Markdown from a model or a user with your theme: headings, lists, task lists, tables on the shadcn Table, quotes, links that open in a new tab and code blocks with their language and a copy button. While streaming it closes half-written code blocks, bold and links, and shows a caret.',
    category: 'ai',
    files: [{ path: 'components/markdown.tsx' }],
    registryDependencies: ['copy-button', 'table'],
    dependencies: ['react-markdown', 'remark-gfm'],
  },
  {
    name: 'reasoning',
    title: 'Reasoning',
    description:
      'A collapsible panel for a model\'s thinking. It opens while the reasoning streams in with a shimmering label, times itself, then folds away into "Thought for 6s" once the answer starts, unless the reader opened it.',
    category: 'ai',
    files: [{ path: 'components/reasoning.tsx' }],
    registryDependencies: ['collapsible', 'text-shimmer'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'tool-call',
    title: 'Tool Call',
    description:
      'Shows a tool the model called: its name, a status from pending to done, the input and output as formatted JSON, and errors. Calls that need a human get Allow and Deny buttons and stay open until answered.',
    category: 'ai',
    files: [{ path: 'components/tool-call.tsx' }],
    registryDependencies: ['badge', 'button', 'collapsible', 'use-controllable-state'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'sources',
    title: 'Sources',
    description:
      'Citations for AI answers: numbered inline chips that preview their page on hover or focus, and a "Used 4 sources" line that opens into a list of links with their sites.',
    category: 'ai',
    files: [{ path: 'components/sources.tsx' }],
    registryDependencies: ['collapsible', 'hover-card'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'model-selector',
    title: 'Model Selector',
    description:
      "A searchable model picker grouped by provider, showing each model's context size, a short description and what it can do: read images, use tools, reason or read files. Fits in a prompt toolbar.",
    category: 'ai',
    files: [{ path: 'components/model-selector.tsx' }],
    registryDependencies: ['button', 'command', 'popover', 'use-controllable-state'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'comment-thread',
    title: 'Comment Thread',
    description:
      'A discussion thread for documents, designs or issues: comments with avatars, emoji reactions you can toggle, indented replies, a composer that sends with Ctrl or ⌘ + Enter, and a resolve button that folds the thread away.',
    category: 'data',
    files: [{ path: 'components/comment-thread.tsx' }],
    registryDependencies: ['avatar', 'button', 'popover', 'textarea', 'use-controllable-state'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'virtual-list',
    title: 'Virtual List',
    description:
      'A list that renders only the rows in view, so thousands of items scroll smoothly. Rows can be any height and are measured as they render, and it asks for the next page as the reader nears the end, with a loading row and an empty state.',
    category: 'data',
    files: [{ path: 'components/virtual-list.tsx' }],
    registryDependencies: [],
    dependencies: ['@tanstack/react-virtual'],
  },
  {
    name: 'time-slot-picker',
    title: 'Time Slot Picker',
    description:
      'Pick a meeting time: a calendar where days without free slots are disabled, beside the times for the chosen day. Booked slots show crossed out, and arrow keys skip over them.',
    category: 'pickers',
    files: [{ path: 'components/time-slot-picker.tsx' }],
    registryDependencies: ['calendar', 'use-controllable-state'],
    dependencies: [],
  },
  {
    name: 'pdf-viewer',
    title: 'PDF Viewer',
    description:
      'Shows a PDF in your page on react-pdf: page arrows and a page number field, zoom steps, fit to width and a download button. Text can be selected and links work, and the arrow keys turn pages.',
    category: 'files',
    files: [{ path: 'components/pdf-viewer.tsx' }],
    registryDependencies: ['button', 'input', 'separator', 'skeleton'],
    dependencies: ['lucide-react', 'react-pdf'],
  },
  {
    name: 'file-card',
    title: 'File Card',
    description:
      'A file as a row for lists or a tile for grids: an icon picked from the type, or an image preview, with the name, size and your own actions. FileIcon and fileKindOf are exported for your own layouts.',
    category: 'files',
    files: [{ path: 'components/file-card.tsx' }],
    registryDependencies: ['format-bytes'],
    dependencies: ['lucide-react'],
  },
  {
    name: 'upload-queue',
    title: 'Upload Queue',
    description:
      'Uploads files a few at a time with progress for each and overall, plus cancel, retry and clear finished. useUploadQueue takes your upload function, so it works with S3, a signed URL or your own API, and pairs with File Dropzone.',
    category: 'files',
    files: [{ path: 'components/upload-queue.tsx' }],
    registryDependencies: ['button', 'progress', 'file-card', 'format-bytes'],
    dependencies: ['lucide-react'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'bottom-nav',
    title: 'Bottom Navigation',
    description:
      'A mobile tab bar with icons, labels, an active pill and count or dot badges. Items can be your router links, it can pin to the bottom clear of the home indicator, and it mirrors in RTL.',
    category: 'navigation',
    files: [{ path: 'components/bottom-nav.tsx' }],
    registryDependencies: ['use-controllable-state'],
    dependencies: ['@radix-ui/react-slot'],
  },
  {
    name: 'swipe-actions',
    title: 'Swipe Actions',
    description:
      'List rows that slide aside to reveal actions, like archive or delete in a mail app. Works with a finger or the mouse, leaves vertical scrolling alone, snaps open or shut, mirrors in RTL, and tabbing to an action slides it into view.',
    category: 'navigation',
    files: [{ path: 'components/swipe-actions.tsx' }],
    registryDependencies: ['compose-refs'],
    dependencies: ['class-variance-authority'],
    cssVars: STATUS_CSS_VARS,
  },
  {
    name: 'pull-to-refresh',
    title: 'Pull to Refresh',
    description:
      'A scroll area that refreshes when pulled down from the top, with a rubber-band feel, an arrow that flips when letting go will refresh, and your shadcn Spinner while it loads. Keeps the page from bouncing underneath.',
    category: 'navigation',
    files: [{ path: 'components/pull-to-refresh.tsx' }],
    registryDependencies: ['spinner'],
    dependencies: ['lucide-react'],
  },
];

/** Installable through the registry but not showcased on the site. */
export interface DistributionOnlyEntry {
  name: string;
  title: string;
  description: string;
  type: 'registry:ui' | 'registry:component' | 'registry:lib' | 'registry:block' | 'registry:theme';
  /** Raw registry.json categories. */
  categories: string[];
  /** Optional because a `registry:theme` item ships only `cssVars`. */
  files?: RegistryFileMeta[];
  registryDependencies?: string[];
  dependencies?: string[];
  cssVars?: RegistryCssVars;
}

export const DISTRIBUTION_ONLY: DistributionOnlyEntry[] = [
  {
    name: 'reveal-observer',
    title: 'Reveal Observer',
    description:
      'One shared IntersectionObserver per threshold for scroll reveals, so a page of reveal components costs a handful of observers.',
    type: 'registry:lib',
    categories: ['primitives'],
    files: [{ path: 'lib/reveal-observer.ts' }],
    registryDependencies: [],
    dependencies: [],
  },
  {
    name: 'accordion',
    title: 'Accordion',
    description: 'Radix-powered accordion primitive used by the FAQ blocks. Plus icon rotates to an X on open.',
    type: 'registry:ui',
    categories: ['primitives'],
    files: [{ path: 'ui/accordion.tsx' }],
    registryDependencies: [],
    dependencies: ['radix-ui', 'lucide-react'],
  },
  {
    name: 'theme-emerald',
    title: 'Emerald theme',
    description:
      'Emerald accent preset for the hirael palette. Sets --primary, --primary-foreground and --ring for light and dark.',
    type: 'registry:theme',
    categories: ['themes'],
    registryDependencies: [],
    dependencies: [],
    cssVars: {
      light: {
        primary: 'oklch(0.52 0.14 155)',
        'primary-foreground': 'oklch(0.98 0.01 155)',
        ring: 'oklch(0.58 0.14 155)',
      },
      dark: {
        primary: 'oklch(0.72 0.16 155)',
        'primary-foreground': 'oklch(0.14 0.02 155)',
        ring: 'oklch(0.68 0.16 155)',
      },
    },
  },
];

export const REGISTRY_BY_NAME: Record<string, RegistryEntryMeta> = Object.fromEntries(REGISTRY.map((r) => [r.name, r]));

export const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  inputs: 'Inputs',
  pickers: 'Pickers',
  files: 'Files',
  data: 'Data display',
  display: 'Display',
  animation: 'Animation',
  navigation: 'Navigation',
  ai: 'AI',
  utilities: 'Hooks & utilities',
  blocks: 'Blocks',
  templates: 'Templates',
};

export const REGISTRY_BY_CATEGORY = (() => {
  const groups: Record<ComponentCategory, RegistryEntryMeta[]> = {
    inputs: [],
    pickers: [],
    files: [],
    data: [],
    display: [],
    animation: [],
    navigation: [],
    ai: [],
    utilities: [],
    blocks: [],
    templates: [],
  };
  for (const entry of REGISTRY) groups[entry.category].push(entry);

  return groups;
})();

export const TEMPLATES = REGISTRY_BY_CATEGORY.templates;

export type UtilityKind = 'hooks' | 'utils';

export const UTILITY_KIND_ORDER: UtilityKind[] = ['hooks', 'utils'];

export const UTILITY_KIND_LABELS: Record<UtilityKind, string> = {
  hooks: 'Hooks',
  utils: 'Utilities',
};

export const UTILITY_KIND_DESCRIPTIONS: Record<UtilityKind, string> = {
  hooks:
    'React hooks for controlled or uncontrolled state, media queries, debouncing, copying to the clipboard and reduced-motion detection. Each installs to your hooks folder on its own.',
  utils:
    'Plain helpers for merging refs and formatting file sizes, with no React state. Each installs to your lib folder.',
};

/** The folder an entry's files live in decides its kind: `hooks/` or `lib/`. */
export const utilityKind = (entry: RegistryEntryMeta): UtilityKind =>
  (entry.files ?? []).every((file) => file.path.startsWith('hooks/')) ? 'hooks' : 'utils';

export const UTILITIES_BY_KIND: Record<UtilityKind, RegistryEntryMeta[]> = {
  hooks: REGISTRY_BY_CATEGORY.utilities.filter((entry) => utilityKind(entry) === 'hooks'),
  utils: REGISTRY_BY_CATEGORY.utilities.filter((entry) => utilityKind(entry) === 'utils'),
};

export const UTILITIES = UTILITY_KIND_ORDER.flatMap((kind) => UTILITIES_BY_KIND[kind]);

/** Category label for cards and search; hooks & utilities show their kind instead. */
export const entryCategoryLabel = (entry: RegistryEntryMeta): string =>
  entry.category === 'utilities' ? UTILITY_KIND_LABELS[utilityKind(entry)] : CATEGORY_LABELS[entry.category];

export const UTILITIES_DESCRIPTION =
  'The hooks and helpers the components are built on: controlled or uncontrolled state, media queries, debouncing, clipboard copies, reduced-motion detection, ref merging and file sizes. Install one on its own when you write your own components.';

export const isComponentEntry = (entry: RegistryEntryMeta) =>
  entry.category !== 'blocks' && entry.category !== 'templates' && entry.category !== 'utilities';

export const COMPONENTS = REGISTRY.filter(isComponentEntry);

/** File paths in this file are base-relative (`ui/button.tsx`) and resolve through `registryFilePath`. */
export const REGISTRY_BASES = ['radix', 'base'] as const;
export type RegistryBase = (typeof REGISTRY_BASES)[number];
export const DEFAULT_BASE: RegistryBase = 'radix';
export const BASE_LABELS: Record<RegistryBase, string> = {
  radix: 'Radix UI',
  base: 'Base UI',
};
export const isRegistryBase = (value: unknown): value is RegistryBase => REGISTRY_BASES.some((base) => base === value);
export const registryBaseDir = (base: RegistryBase) => `registry/hirael/bases/${base}`;
/** Hooks and utilities touch no primitive, so one copy in `registry/hirael/{hooks,lib}` serves both bases. */
export const isSharedRegistryFile = (file: string) => file.startsWith('hooks/') || file.startsWith('lib/');
export const registryFilePath = (base: RegistryBase, file: string) =>
  isSharedRegistryFile(file) ? `registry/hirael/${file}` : `${registryBaseDir(base)}/${file}`;
export const registryItemPath = (base: RegistryBase, name: string) =>
  base === DEFAULT_BASE ? `/r/${name}.json` : `/r/${base}/${name}.json`;

export const registryMarkdownPath = (base: RegistryBase, name: string) =>
  base === DEFAULT_BASE ? `/r/${name}.md` : `/r/${base}/${name}.md`;

/** Items declare npm dependencies once, for Radix; the Base UI tree swaps Radix-backed packages for @base-ui/react. */
export const BASE_UI_PACKAGE = '@base-ui/react';
const RADIX_BACKED = (pkg: string) => pkg === 'radix-ui' || pkg.startsWith('@radix-ui/') || pkg === 'vaul';

export const basePackages = (base: RegistryBase, packages: readonly string[], importsBaseUi = false): string[] => {
  if (base === 'radix') return [...packages];
  const mapped = packages.map((pkg) => (RADIX_BACKED(pkg) ? BASE_UI_PACKAGE : pkg));
  if (importsBaseUi) mapped.push(BASE_UI_PACKAGE);

  return [...new Set(mapped)];
};

/** `slug` is the basename under `<base>/examples/`. The first example is the preview used in grids and embeds. */
export interface ExampleRef {
  slug: string;
  title: string;
}

const EXAMPLE_OVERRIDES: Record<string, ExampleRef[]> = {
  'code-block': [
    { slug: 'code-block-demo', title: 'Example' },
    { slug: 'code-block-streaming', title: 'Streaming code' },
    { slug: 'code-block-install-tabs', title: 'Package manager tabs' },
  ],
  'multi-select': [
    { slug: 'multi-select-demo', title: 'Example' },
    { slug: 'multi-select-disabled', title: 'Disabled and locked options' },
    { slug: 'multi-select-limit', title: 'Selection limit' },
    { slug: 'multi-select-loading', title: 'Loading on open' },
  ],
  'tag-input': [
    { slug: 'tag-input-demo', title: 'Tags' },
    { slug: 'tag-input-emails', title: 'Validated emails' },
  ],
  'date-picker': [
    { slug: 'date-picker-demo', title: 'Popover' },
    { slug: 'date-picker-inline', title: 'Inline calendar' },
    { slug: 'date-picker-bounded', title: 'Bounded, weekends disabled' },
    { slug: 'date-picker-hijri', title: 'Hijri calendar' },
  ],
  'date-range-picker': [
    { slug: 'date-range-picker-demo', title: 'Presets' },
    { slug: 'date-range-picker-inline', title: 'Inline calendar' },
    { slug: 'date-range-picker-bounded', title: 'Bounded, weekends disabled' },
    { slug: 'date-range-picker-hijri', title: 'Hijri calendar' },
  ],
  'date-time-picker': [
    { slug: 'date-time-picker-demo', title: 'Example' },
    { slug: 'date-time-picker-hijri', title: 'Hijri calendar' },
  ],
};

export const getExamples = (name: string): ExampleRef[] => {
  return EXAMPLE_OVERRIDES[name] ?? [{ slug: `${name}-demo`, title: 'Example' }];
};

export const BLOCK_KIND_LABELS: Record<BlockKind, string> = {
  hero: 'Hero sections',
  feature: 'Features',
  process: 'How it works',
  pricing: 'Pricing',
  comparison: 'Comparison',
  team: 'Team',
  stats: 'Stats',
  testimonial: 'Testimonials',
  cta: 'Call-to-action',
  newsletter: 'Newsletter',
  faq: 'FAQ',
  login: 'Auth',
  header: 'Headers',
  footer: 'Footers',
  'not-found': 'Status pages',
  'logo-cloud': 'Logo cloud',
  contact: 'Contact',
  careers: 'Careers',
  blog: 'Blog',
  ecommerce: 'E-commerce',
  booking: 'Booking',
  location: 'Locations',
  menu: 'Menu',
  'help-center': 'Help center',
  legal: 'Legal',
  invoice: 'Invoice',
  inbox: 'Inbox',
  profile: 'Profile',
  dashboard: 'Dashboard',
  integrations: 'Integrations',
  'image-gallery': 'Image gallery',
  'app-shell': 'App shell',
  cloud: 'Cloud',
  saas: 'SaaS',
  ai: 'AI',
  widgets: 'Widgets',
  changelog: 'Changelog',
  'page-header': 'Page headers',
  'empty-state': 'Empty states',
  search: 'Search',
  survey: 'Surveys',
  charts: 'Charts',
  bento: 'Bento grids',
  chat: 'Chat',
};

const NUMBERED_SLUG = /^(.*)-(\d+)$/;

// Blocks titled by number list as login-01, login-02 … within a category, wherever they sit in this file.
const byNumberedSlug = (entries: RegistryEntryMeta[]): RegistryEntryMeta[] => {
  const prefixRank = new Map<string, number>();
  const keyed = entries.map((entry) => {
    const match = NUMBERED_SLUG.exec(entry.name);
    const prefix = match?.[1] ?? entry.name;
    if (!prefixRank.has(prefix)) prefixRank.set(prefix, prefixRank.size);

    return { entry, rank: prefixRank.get(prefix) ?? 0, number: match ? Number(match[2]) : 0 };
  });

  return keyed.sort((a, b) => a.rank - b.rank || a.number - b.number).map(({ entry }) => entry);
};

export const BLOCKS_BY_KIND = (() => {
  const groups: Record<BlockKind, RegistryEntryMeta[]> = {
    hero: [],
    feature: [],
    process: [],
    pricing: [],
    comparison: [],
    team: [],
    stats: [],
    testimonial: [],
    cta: [],
    newsletter: [],
    faq: [],
    login: [],
    header: [],
    footer: [],
    'not-found': [],
    'logo-cloud': [],
    contact: [],
    careers: [],
    blog: [],
    ecommerce: [],
    booking: [],
    location: [],
    menu: [],
    'help-center': [],
    legal: [],
    invoice: [],
    inbox: [],
    profile: [],
    dashboard: [],
    integrations: [],
    'image-gallery': [],
    'app-shell': [],
    cloud: [],
    saas: [],
    ai: [],
    widgets: [],
    changelog: [],
    'page-header': [],
    'empty-state': [],
    search: [],
    survey: [],
    charts: [],
    bento: [],
    chat: [],
  };
  for (const entry of byNumberedSlug(REGISTRY.filter((item) => item.category === 'blocks'))) {
    if (entry.blockKind) groups[entry.blockKind].push(entry);
  }

  return groups;
})();

export const BLOCK_KIND_ORDER: BlockKind[] = [
  'hero',
  'feature',
  'bento',
  'process',
  'pricing',
  'comparison',
  'team',
  'stats',
  'testimonial',
  'cta',
  'newsletter',
  'faq',
  'login',
  'header',
  'footer',
  'not-found',
  'logo-cloud',
  'contact',
  'location',
  'menu',
  'help-center',
  'legal',
  'careers',
  'blog',
  'ecommerce',
  'booking',
  'profile',
  'invoice',
  'inbox',
  'dashboard',
  'integrations',
  'image-gallery',
  'app-shell',
  'cloud',
  'saas',
  'ai',
  'widgets',
  'page-header',
  'empty-state',
  'search',
  'survey',
  'charts',
  'chat',
  'changelog',
];

export const COMPONENT_CATEGORY_ORDER: Exclude<ComponentCategory, 'blocks' | 'templates' | 'utilities'>[] = [
  'inputs',
  'pickers',
  'files',
  'data',
  'display',
  'animation',
  'navigation',
  'ai',
];

export const COMPONENT_CATEGORY_DESCRIPTIONS: Record<(typeof COMPONENT_CATEGORY_ORDER)[number], string> = {
  inputs:
    'Multi-select, autocomplete, tag, phone, currency, masked, address and credit card inputs and a Linear-style filter builder, plus rich text, mentions and a signature pad. Each handles keyboard, RTL and validation states like a shadcn Input, so it drops into an existing form.',
  pickers:
    'Date, date and time, date range, time, month, year, color and emoji pickers, plus a booking slot picker, with full keyboard navigation.',
  files:
    'Drag-and-drop upload zones, an upload queue with progress and retry, file cards, a PDF viewer, an image cropper, an avatar uploader and a local media picker, with previews, size limits and clear controls already wired.',
  data: 'Data tables, kanban boards, sortable lists, virtual lists, comment threads, description lists, tree views, timelines, calendar heatmaps, sparklines and metric cards for showing structured data.',
  display:
    'Callouts, code blocks, a JSON viewer, lightboxes, marquees, QR codes, audio playback and confirm dialogs, styled with your tokens so they match the rest of the UI.',
  animation:
    'Scroll and text reveals, spotlight and tilt cards, magnetic buttons, cursor glow and a morphing dialog. Every effect honors prefers-reduced-motion.',
  navigation:
    'Steppers, product tours, a command palette, theme and language switchers, a mobile tab bar, swipe actions, pull to refresh, a dock, floating toolbars, split views and a table of contents, with keyboard focus that mirrors in RTL.',
  ai: 'Parts for AI chat and agent UIs: a reasoning panel that times itself, tool calls with an approval step, citations with hover previews, and a model picker with capabilities and context size.',
};

export const BLOCK_KIND_SLUGS: Record<BlockKind, string> = {
  hero: 'hero',
  feature: 'features',
  bento: 'bento',
  process: 'process',
  pricing: 'pricing',
  comparison: 'comparison',
  team: 'team',
  stats: 'stats',
  testimonial: 'testimonials',
  cta: 'cta',
  newsletter: 'newsletter',
  faq: 'faqs',
  login: 'auth',
  header: 'header',
  footer: 'footer',
  'not-found': 'not-found',
  'logo-cloud': 'logo-cloud',
  contact: 'contact',
  careers: 'careers',
  blog: 'blog',
  ecommerce: 'ecommerce',
  booking: 'booking',
  location: 'location',
  menu: 'menu',
  'help-center': 'help-center',
  legal: 'legal',
  invoice: 'invoice',
  inbox: 'inbox',
  profile: 'profile',
  dashboard: 'dashboard',
  integrations: 'integrations',
  'image-gallery': 'image-gallery',
  'app-shell': 'app-shell',
  cloud: 'cloud',
  saas: 'saas',
  ai: 'ai',
  widgets: 'widgets',
  changelog: 'changelog',
  'page-header': 'page-header',
  'empty-state': 'empty-states',
  search: 'search',
  survey: 'survey',
  charts: 'charts',
  chat: 'chat',
};

export const entryCategorySlug = (entry: RegistryEntryMeta): string => {
  if (entry.category === 'blocks' && entry.blockKind) return BLOCK_KIND_SLUGS[entry.blockKind];
  if (entry.category === 'utilities') return utilityKind(entry);

  return entry.category;
};

export const entryHref = (entry: RegistryEntryMeta): string => {
  if (entry.category === 'templates') return `/templates/${entry.name}`;
  if (entry.category === 'utilities') return `/utilities/${utilityKind(entry)}/${entry.name}`;
  if (entry.category === 'blocks') return `/blocks/${entryCategorySlug(entry)}/${entry.name}`;

  return `/components/${entry.category}/${entry.name}`;
};

const embedPrefix = (base: RegistryBase) => (base === DEFAULT_BASE ? '/embed' : `/embed/${base}`);

export const entryEmbedHref = (entry: RegistryEntryMeta, base: RegistryBase = DEFAULT_BASE): string => {
  const prefix = embedPrefix(base);
  if (entry.category === 'templates') return `${prefix}/templates/${entry.name}`;

  return `${prefix}/blocks/${entryCategorySlug(entry)}/${entry.name}`;
};

export const exampleEmbedHref = (entry: RegistryEntryMeta, slug: string, base: RegistryBase = DEFAULT_BASE): string =>
  `${embedPrefix(base)}/components/${entry.name}/${slug}`;

export const entryFileLabel = (entry: RegistryEntryMeta): string => {
  const count = entry.files?.length ?? 0;

  return `${count} file${count === 1 ? '' : 's'}`;
};

export const COMPONENTS_ORDERED: RegistryEntryMeta[] = COMPONENT_CATEGORY_ORDER.flatMap(
  (cat) => REGISTRY_BY_CATEGORY[cat],
);

export const BLOCKS_ORDERED: RegistryEntryMeta[] = BLOCK_KIND_ORDER.flatMap((kind) => BLOCKS_BY_KIND[kind]);

const catalogListFor = (entry: RegistryEntryMeta): RegistryEntryMeta[] =>
  entry.category === 'templates'
    ? TEMPLATES
    : entry.category === 'blocks'
      ? BLOCKS_ORDERED
      : entry.category === 'utilities'
        ? UTILITIES
        : COMPONENTS_ORDERED;

interface EntryPosition {
  index: number;
  total: number;
}

export const entryPosition = (entry: RegistryEntryMeta): EntryPosition => {
  const list = catalogListFor(entry);

  return { index: list.findIndex((e) => e.name === entry.name) + 1, total: list.length };
};

interface EntrySiblings {
  prev: RegistryEntryMeta | null;
  next: RegistryEntryMeta | null;
}

export const entrySiblings = (entry: RegistryEntryMeta): EntrySiblings => {
  const list = catalogListFor(entry);
  const i = list.findIndex((e) => e.name === entry.name);
  if (i === -1) return { prev: null, next: null };

  return {
    prev: i > 0 ? list[i - 1] : null,
    next: i < list.length - 1 ? list[i + 1] : null,
  };
};
